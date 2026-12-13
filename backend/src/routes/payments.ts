import { BookingStatus, PaymentStatus, type PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { type AuthenticatedRequest, requireAuth } from '../auth/middleware.js';
import { AppError } from '../http/app-error.js';
import { createRazorpayOrder, type RazorpayConfig, verifyRazorpayPayment } from '../payments/razorpay.js';

const orderSchema = z.object({ bookingId: z.string().min(1) });
const verificationSchema = z.object({ razorpayOrderId: z.string().min(1), razorpayPaymentId: z.string().min(1), razorpaySignature: z.string().min(1) });

export type UpiPaymentConfig = { vpa: string; payeeName: string };

export function paymentsRouter(
  prisma: PrismaClient,
  jwtSecret: string,
  razorpay: RazorpayConfig | undefined,
  upiPayment?: UpiPaymentConfig,
): Router {
  const router = Router();

  router.get('/config', (_request, response) => {
    const razorpayConfigured = Boolean(razorpay);
    const upiConfigured = Boolean(upiPayment?.vpa);
    response.json({
      data: {
        razorpayConfigured,
        upiConfigured,
        ...(upiPayment?.vpa ? { upiVpa: upiPayment.vpa, upiPayeeName: upiPayment.payeeName } : {}),
        availableMethods: [
          ...(razorpayConfigured ? ['RAZORPAY'] : []),
          'UPI_DIRECT',
          'PAY_AT_VENUE',
        ],
      },
    });
  });

  router.post('/orders', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      if (!razorpay) throw new AppError(503, 'PAYMENT_UNAVAILABLE', 'Payment service is not configured');
      const { bookingId } = orderSchema.parse(request.body);
      const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
      const auth = (request as AuthenticatedRequest).auth!;
      if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      if (booking.userId !== auth.sub && auth.role !== 'ADMIN') throw new AppError(403, 'FORBIDDEN', 'You do not own this booking');
      if (booking.status !== BookingStatus.CONFIRMED) throw new AppError(409, 'BOOKING_NOT_PAYABLE', 'Cancelled bookings cannot be paid');
      const existingPendingPayment = await prisma.payment.findFirst({
        where: { bookingId: booking.id, status: PaymentStatus.PENDING },
        select: { id: true },
      });
      if (existingPendingPayment) throw new AppError(409, 'PAYMENT_IN_PROGRESS', 'A payment checkout is already in progress for this booking');
      const amountInPaise = booking.totalPriceInr.mul(100).toNumber();
      if (!Number.isSafeInteger(amountInPaise)) throw new AppError(500, 'PAYMENT_AMOUNT_INVALID', 'Payment amount cannot be processed');
      const order = await createRazorpayOrder(razorpay, amountInPaise, booking.id);
      const payment = await prisma.payment.create({ data: { bookingId: booking.id, gatewayOrderId: order.id, amountInr: booking.totalPriceInr } });
      response.status(201).json({ data: { paymentId: payment.id, orderId: order.id, keyId: razorpay.keyId, amountInPaise: order.amount, currency: order.currency } });
    } catch (error) { next(asPaymentError(error)); }
  });
  router.post('/verify', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      if (!razorpay) throw new AppError(503, 'PAYMENT_UNAVAILABLE', 'Payment service is not configured');
      const input = verificationSchema.parse(request.body);
      const payment = await prisma.payment.findUnique({ where: { gatewayOrderId: input.razorpayOrderId }, include: { booking: true } });
      const auth = (request as AuthenticatedRequest).auth!;
      if (!payment) throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Payment order not found');
      if (payment.booking.userId !== auth.sub && auth.role !== 'ADMIN') throw new AppError(403, 'FORBIDDEN', 'You do not own this payment');
      if (!verifyRazorpayPayment(razorpay, input.razorpayOrderId, input.razorpayPaymentId, input.razorpaySignature)) throw new AppError(400, 'PAYMENT_SIGNATURE_INVALID', 'Payment verification failed');
      const updated = await prisma.payment.update({ where: { id: payment.id }, data: { gatewayPaymentId: input.razorpayPaymentId, status: PaymentStatus.PAID } });
      response.json({ data: { id: updated.id, status: updated.status } });
    } catch (error) { next(asPaymentError(error)); }
  });
  return router;
}
function asPaymentError(error: unknown): unknown { return error instanceof z.ZodError ? new AppError(400, 'VALIDATION_ERROR', 'Request data is invalid') : error; }
