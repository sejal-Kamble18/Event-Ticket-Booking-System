import { existsSync } from 'node:fs';
import { join } from 'node:path';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { PrismaClient } from '@prisma/client';
import { errorHandler, notFoundHandler } from './http/errors.js';
import { authRouter } from './routes/auth.js';
import { bookingsRouter } from './routes/bookings.js';
import { eventsRouter } from './routes/events.js';
import { adminRouter } from './routes/admin.js';
import { paymentsRouter, type UpiPaymentConfig } from './routes/payments.js';
import { razorpayWebhookHandler } from './routes/webhooks.js';
import { externalEventsRouter } from './routes/external-events.js';
import type { RazorpayConfig } from './payments/razorpay.js';

type CreateAppOptions = {
  prisma?: PrismaClient;
  jwtSecret?: string;
  razorpay?: RazorpayConfig;
  upiPayment?: UpiPaymentConfig;
  frontendOrigin?: string;
  ticketmasterApiKey?: string;
  staticDir?: string;
};

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
    }),
  );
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
    app.use('/api/payments', paymentsRouter(options.prisma, options.jwtSecret, options.razorpay, options.upiPayment));
    app.use('/api/admin', adminRouter(options.prisma, options.jwtSecret));
  }

  if (options.staticDir && existsSync(options.staticDir)) {
    const indexHtml = join(options.staticDir, 'index.html');
    app.use(express.static(options.staticDir));
    app.get(/^(?!\/api(?:\/|$)|\/health$).*/, (_request, response) => {
      response.sendFile(indexHtml);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
