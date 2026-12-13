import { PaymentStatus, type PrismaClient } from '@prisma/client';
import type { RequestHandler } from 'express';
import { AppError } from '../http/app-error.js';
import { type RazorpayConfig, verifyRazorpayWebhook } from '../payments/razorpay.js';

export function razorpayWebhookHandler(prisma: PrismaClient, razorpay: RazorpayConfig | undefined): RequestHandler {
  return async (request, response, next) => {
    try {
      if (!razorpay?.webhookSecret) throw new AppError(503, 'WEBHOOK_UNAVAILABLE', 'Razorpay webhook is not configured');
      if (!Buffer.isBuffer(request.body)) throw new AppError(400, 'WEBHOOK_INVALID', 'Webhook payload must be raw JSON');
      const signature = request.header('x-razorpay-signature');
      if (!signature || !verifyRazorpayWebhook(razorpay, request.body, signature)) throw new AppError(400, 'WEBHOOK_SIGNATURE_INVALID', 'Webhook signature is invalid');
      const payload = JSON.parse(request.body.toString('utf8')) as { event?: string; payload?: { payment?: { entity?: { order_id?: string; id?: string } } } };
      const payment = payload.payload?.payment?.entity;
      if (payload.event === 'payment.captured' && payment?.order_id && payment.id) await prisma.payment.updateMany({ where: { gatewayOrderId: payment.order_id, gatewayPaymentId: null }, data: { gatewayPaymentId: payment.id, status: PaymentStatus.PAID } });
      if (payload.event === 'payment.failed' && payment?.order_id) await prisma.payment.updateMany({ where: { gatewayOrderId: payment.order_id, status: PaymentStatus.PENDING }, data: { status: PaymentStatus.FAILED } });
      response.status(204).send();
    } catch (error) { next(error); }
  };
}
