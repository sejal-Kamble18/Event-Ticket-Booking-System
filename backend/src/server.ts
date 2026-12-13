import { config } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { resolveRuntimePrisma } from './db/prisma.js';
import { configuredRazorpay } from './payments/razorpay.js';

const currentDir = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(currentDir, '../../.env') });

async function start(): Promise<void> {
  const env = loadEnv();
  const razorpay = configuredRazorpay(env);
  const staticDir = resolve(currentDir, '../../frontend/dist');
  const prisma = await resolveRuntimePrisma();

  const upiPayment = env.UPI_VPA
    ? { vpa: env.UPI_VPA, payeeName: env.UPI_PAYEE_NAME ?? 'Event Booking System' }
    : undefined;

  const app = createApp({
    prisma,
    jwtSecret: env.JWT_SECRET,
    frontendOrigin: env.FRONTEND_ORIGIN,
    staticDir,
    ...(razorpay ? { razorpay } : {}),
    ...(upiPayment ? { upiPayment } : {}),
    ...(env.TICKETMASTER_API_KEY ? { ticketmasterApiKey: env.TICKETMASTER_API_KEY } : {}),
  });

  app.listen(env.PORT, '0.0.0.0', () => {
    console.info(`Event Booking System listening on http://0.0.0.0:${env.PORT}`);
  });
}

void start();
