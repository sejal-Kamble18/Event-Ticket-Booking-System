import { config } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { prisma } from './db/prisma.js';
import { configuredRazorpay } from './payments/razorpay.js';

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const env = loadEnv();
const razorpay = configuredRazorpay(env);
const app = createApp({ prisma, jwtSecret: env.JWT_SECRET, frontendOrigin: env.FRONTEND_ORIGIN, ...(razorpay ? { razorpay } : {}), ...(env.TICKETMASTER_API_KEY ? { ticketmasterApiKey: env.TICKETMASTER_API_KEY } : {}) });

app.listen(env.PORT, () => {
  console.info(`Event Booking System API listening on port ${env.PORT}`);
});
