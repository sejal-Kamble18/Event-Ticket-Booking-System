import { BookingStatus, Prisma, type PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { type AuthenticatedRequest, requireAuth } from '../auth/middleware.js';
import { assertBookable, assertCancellable, BookingPolicyError } from '../domain/booking-policy.js';
import { AppError } from '../http/app-error.js';

const bookingSchema = z.object({ tickets: z.coerce.number().int().min(1).max(1_000), ticketTypeId: z.string().min(1).optional() });

export function bookingsRouter(prisma: PrismaClient, jwtSecret: string): Router {
  const router = Router();

  router.post('/events/:id/book', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const { tickets, ticketTypeId } = bookingSchema.parse(request.body);
      const booking = await prisma.$transaction(
        async (transaction) => {
          const event = await transaction.event.findUnique({ where: { id: request.params.id } });
          if (!event || event.status !== 'PUBLISHED') throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
          assertBookable(event, tickets, new Date());
          const ticketType = ticketTypeId
            ? await transaction.ticketType.findFirst({ where: { id: ticketTypeId, eventId: event.id } })
            : null;
          if (ticketTypeId && !ticketType) throw new AppError(404, 'TICKET_TYPE_NOT_FOUND', 'Ticket type not found for this event');
          if (ticketType) {
            assertBookable({ startsAt: event.startsAt, seatsAvailable: ticketType.seatsAvailable }, tickets, new Date());
            const reservedTier = await transaction.ticketType.updateMany({
              where: { id: ticketType.id, seatsAvailable: { gte: tickets } },
              data: { seatsAvailable: { decrement: tickets } },
            });
            if (reservedTier.count !== 1) throw new AppError(409, 'INSUFFICIENT_INVENTORY', 'Tickets are no longer available');
          }
          const reserved = await transaction.event.updateMany({
            where: { id: event.id, seatsAvailable: { gte: tickets } },
            data: { seatsAvailable: { decrement: tickets } },
          });
          if (reserved.count !== 1) throw new AppError(409, 'INSUFFICIENT_INVENTORY', 'Tickets are no longer available');
          const ticketPriceInr = ticketType?.priceInr ?? event.ticketPriceInr;
          return transaction.booking.create({
            data: {
              userId: (request as AuthenticatedRequest).auth!.sub,
              eventId: event.id,
              ...(ticketType ? { ticketTypeId: ticketType.id } : {}),
              tickets,
              ticketPriceInr,
              totalPriceInr: ticketPriceInr.mul(tickets),
            },
            include: { event: true, ticketType: true, payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      response.status(201).json({ data: booking });
    } catch (error) {
      next(asBookingError(error));
    }
  });

  router.get('/bookings/me', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const bookings = await prisma.booking.findMany({
        where: { userId: (request as AuthenticatedRequest).auth!.sub },
        include: {
          event: true,
          ticketType: true,
          payments: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
      });
      response.json({ data: bookings });
    } catch (error) {
      next(error);
    }
  });

  router.get('/bookings/organizer', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const auth = (request as AuthenticatedRequest).auth!;
      const where = auth.role === 'ADMIN' ? {} : { event: { ownerId: auth.sub } };
      const bookings = await prisma.booking.findMany({
        where,
        include: {
          event: { select: { id: true, name: true, startsAt: true, venue: true, city: true } },
          ticketType: true,
          user: { select: { id: true, displayName: true, email: true } },
          payments: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
      });
      response.json({ data: bookings });
    } catch (error) {
      next(error);
    }
  });

  router.get('/bookings/:id', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const auth = (request as AuthenticatedRequest).auth!;
      const booking = await prisma.booking.findUnique({
        where: { id: request.params.id },
        include: {
          event: true,
          ticketType: true,
          payments: { orderBy: { createdAt: 'desc' } },
          user: { select: { id: true, displayName: true, email: true } },
        },
      });
      if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      if (booking.userId !== auth.sub && auth.role !== 'ADMIN') {
        throw new AppError(403, 'FORBIDDEN', 'You do not own this booking');
      }
      response.json({ data: booking });
    } catch (error) {
      next(error);
    }
  });

  router.post('/bookings/:id/cancel', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const cancelled = await prisma.$transaction(
        async (transaction) => {
          const booking = await transaction.booking.findUnique({
            where: { id: request.params.id },
            include: { event: true, ticketType: true },
          });
          if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
          const auth = (request as AuthenticatedRequest).auth!;
          if (booking.userId !== auth.sub && auth.role !== 'ADMIN') {
            throw new AppError(403, 'FORBIDDEN', 'You do not own this booking');
          }
          assertCancellable({ status: booking.status, startsAt: booking.event.startsAt }, new Date());
          const updated = await transaction.booking.updateMany({
            where: { id: booking.id, status: BookingStatus.CONFIRMED },
            data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
          });
          if (updated.count !== 1) throw new AppError(409, 'BOOKING_ALREADY_CANCELLED', 'This booking has already been cancelled');
          await transaction.event.update({
            where: { id: booking.eventId },
            data: { seatsAvailable: { increment: booking.tickets } },
          });
          if (booking.ticketTypeId) {
            await transaction.ticketType.update({ where: { id: booking.ticketTypeId }, data: { seatsAvailable: { increment: booking.tickets } } });
          }
          return transaction.booking.findUniqueOrThrow({
            where: { id: booking.id },
            include: { event: true, ticketType: true, payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      response.json({ data: cancelled });
    } catch (error) {
      next(asBookingError(error));
    }
  });

  return router;
}

function asBookingError(error: unknown): unknown {
  if (error instanceof z.ZodError) return new AppError(400, 'VALIDATION_ERROR', 'Request data is invalid');
  if (error instanceof BookingPolicyError) return new AppError(409, 'BOOKING_NOT_ALLOWED', error.message);
  return error;
}
