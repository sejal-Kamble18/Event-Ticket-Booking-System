import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { type AuthenticatedRequest, requireAuth } from '../auth/middleware.js';
import { hashPassword, verifyPassword } from '../auth/passwords.js';
import { issueToken } from '../auth/tokens.js';
import { AppError } from '../http/app-error.js';

const registerSchema = z.object({
  email: z
    .string()
    .email()
    .max(320)
    .transform((value) => value.toLowerCase()),
  displayName: z.string().trim().min(2).max(80),
  password: z.string().min(12).max(128),
});
const loginSchema = registerSchema.pick({ email: true, password: true });
const profileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2).max(80).optional(),
    emailNotifications: z.boolean().optional(),
    eventRecommendations: z.boolean().optional(),
    smsNotifications: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field must be provided' });

const userSelect = {
  id: true,
  email: true,
  displayName: true,
  role: true,
  emailNotifications: true,
  eventRecommendations: true,
  smsNotifications: true,
  createdAt: true,
} as const;

export function authRouter(prisma: PrismaClient, jwtSecret: string): Router {
  const router = Router();

  router.post('/register', async (request, response, next) => {
    try {
      const input = registerSchema.parse(request.body);
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (existing) throw new AppError(409, 'EMAIL_IN_USE', 'An account already exists for this email');
      const user = await prisma.user.create({
        data: {
          email: input.email,
          displayName: input.displayName,
          passwordHash: await hashPassword(input.password),
        },
        select: userSelect,
      });
      response.status(201).json({
        data: { token: issueToken({ sub: user.id, role: user.role }, jwtSecret), user },
      });
    } catch (error) {
      next(validationError(error));
    }
  });

  router.post('/login', async (request, response, next) => {
    try {
      const input = loginSchema.parse(request.body);
      const user = await prisma.user.findUnique({ where: { email: input.email } });
      if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
      }
      response.json({
        data: {
          token: issueToken({ sub: user.id, role: user.role }, jwtSecret),
          user: {
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            role: user.role,
            emailNotifications: user.emailNotifications,
            eventRecommendations: user.eventRecommendations,
            smsNotifications: user.smsNotifications,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      next(validationError(error));
    }
  });

  router.get('/me', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const auth = (request as AuthenticatedRequest).auth!;
      const user = await prisma.user.findUnique({ where: { id: auth.sub }, select: userSelect });
      if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User account not found');
      response.json({ data: user });
    } catch (error) {
      next(validationError(error));
    }
  });

  router.patch('/me', requireAuth(jwtSecret), async (request, response, next) => {
    try {
      const auth = (request as AuthenticatedRequest).auth!;
      const input = profileUpdateSchema.parse(request.body);
      const updated = await prisma.user.update({
        where: { id: auth.sub },
        data: {
          ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
          ...(input.emailNotifications !== undefined ? { emailNotifications: input.emailNotifications } : {}),
          ...(input.eventRecommendations !== undefined ? { eventRecommendations: input.eventRecommendations } : {}),
          ...(input.smsNotifications !== undefined ? { smsNotifications: input.smsNotifications } : {}),
        },
        select: userSelect,
      });
      response.json({ data: updated });
    } catch (error) {
      next(validationError(error));
    }
  });

  return router;
}

function validationError(error: unknown): unknown {
  return error instanceof z.ZodError ? new AppError(400, 'VALIDATION_ERROR', 'Request data is invalid') : error;
}
