import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { PrismaClient } from '@prisma/client';
import { errorHandler, notFoundHandler } from './http/errors.js';
import { authRouter } from './routes/auth.js';
import { bookingsRouter } from './routes/bookings.js';
import { eventsRouter } from './routes/events.js';
import { adminRouter } from './routes/admin.js';
import { paymentsRouter } from './routes/payments.js';
import { razorpayWebhookHandler } from './routes/webhooks.js';
import { externalEventsRouter } from './routes/external-events.js';
import type { RazorpayConfig } from './payments/razorpay.js';

type CreateAppOptions = { prisma?: PrismaClient; jwtSecret?: string; razorpay?: RazorpayConfig; frontendOrigin?: string; ticketmasterApiKey?: string };
export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({
    origin: options.frontendOrigin
      ? (origin, callback) => callback(null, !origin || origin === options.frontendOrigin)
      : false,
  }));
  if (options.prisma) app.post('/api/payments/webhook', express.raw({ type: 'application/json', limit: '100kb' }), razorpayWebhookHandler(options.prisma, options.razorpay));
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_request, response) => response.status(200).json({ status: 'ok' }));
  app.use('/api/external-events', externalEventsRouter(options.ticketmasterApiKey));
  if (options.prisma && options.jwtSecret) {
    app.use('/api/auth', authRouter(options.prisma, options.jwtSecret));
    app.use('/api/events', eventsRouter(options.prisma, options.jwtSecret));
    app.use('/api', bookingsRouter(options.prisma, options.jwtSecret));
    app.use('/api/payments', paymentsRouter(options.prisma, options.jwtSecret, options.razorpay));
    app.use('/api/admin', adminRouter(options.prisma, options.jwtSecret));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
