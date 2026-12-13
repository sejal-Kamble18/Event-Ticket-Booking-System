import { BookingStatus, EventStatus, PaymentStatus, UserRole, type PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../auth/middleware.js';
import { AppError } from '../http/app-error.js';

export function adminRouter(prisma: PrismaClient, jwtSecret: string): Router {
  const router = Router();
  router.use(requireAuth(jwtSecret), requireAdmin);

  router.get('/overview', async (_request, response, next) => {
    try {
      const [totalUsers, totalEvents, bookings, payments] = await Promise.all([
        prisma.user.count(),
        prisma.event.count(),
        prisma.booking.findMany({
          select: { totalPriceInr: true, status: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.payment.findMany({
          select: { id: true, status: true, amountInr: true },
        }),
      ]);

      const confirmedBookings = bookings.filter((b) => b.status === BookingStatus.CONFIRMED);
      const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.totalPriceInr), 0);
      const pendingRefunds = payments.filter((p) => p.status === PaymentStatus.PENDING || p.status === PaymentStatus.FAILED).length;

      const monthlyMap = new Map<string, number>();
      for (const b of confirmedBookings) {
        const key = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(b.createdAt));
        monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + Number(b.totalPriceInr));
      }
      const monthlyRevenue = Array.from(monthlyMap.entries()).map(([label, revenueInr]) => ({
        label,
        revenueInr: Number(revenueInr.toFixed(2)),
      }));

      response.json({
        data: {
          totalUsers,
          totalEvents,
          totalBookings: confirmedBookings.length,
          totalRevenueInr: totalRevenue.toFixed(2),
          pendingRefunds,
          monthlyRevenue,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/users', async (_request, response, next) => {
    try {
      const users = await prisma.user.findMany({
        select: { id: true, email: true, displayName: true, role: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      });
      response.json({ data: users });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/users/:id/role', async (request, response, next) => {
    try {
      const { role } = z.object({ role: z.nativeEnum(UserRole) }).parse(request.body);
      const updated = await prisma.user.update({
        where: { id: request.params.id },
        data: { role },
        select: { id: true, email: true, displayName: true, role: true, createdAt: true },
      });
      response.json({ data: updated });
    } catch (error) {
      next(error instanceof z.ZodError ? new AppError(400, 'VALIDATION_ERROR', 'Invalid role') : error);
    }
  });

  router.get('/events', async (_request, response, next) => {
    try {
      const events = await prisma.event.findMany({
        include: { owner: { select: { id: true, email: true, displayName: true } } },
        orderBy: { startsAt: 'asc' },
      });
      response.json({ data: events });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/events/:id/status', async (request, response, next) => {
    try {
      const { status } = z.object({ status: z.nativeEnum(EventStatus) }).parse(request.body);
      const updated = await prisma.event.update({
        where: { id: request.params.id },
        data: { status },
        include: { owner: { select: { id: true, email: true, displayName: true } } },
      });
      response.json({ data: updated });
    } catch (error) {
      next(error instanceof z.ZodError ? new AppError(400, 'VALIDATION_ERROR', 'Invalid status') : error);
    }
  });

  router.get('/bookings', async (_request, response, next) => {
    try {
      const bookings = await prisma.booking.findMany({
        include: {
          user: { select: { id: true, email: true, displayName: true } },
          event: true,
          payments: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
      });
      response.json({ data: bookings });
    } catch (error) {
      next(error);
    }
  });

  router.get('/payments', async (_request, response, next) => {
    try {
      const payments = await prisma.payment.findMany({
        include: {
          booking: {
            include: {
              user: { select: { id: true, email: true, displayName: true } },
              event: { select: { id: true, name: true, startsAt: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      response.json({ data: payments });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
