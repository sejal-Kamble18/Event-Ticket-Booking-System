import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { AppError } from '../http/app-error.js';

const claimsSchema = z.object({ sub: z.string().min(1), role: z.enum(['CUSTOMER', 'ADMIN']) });
export type AuthClaims = z.infer<typeof claimsSchema>;

export function issueToken(claims: AuthClaims, secret: string): string { return jwt.sign(claims, secret, { expiresIn: '1h', issuer: 'event-booking-system', audience: 'event-booking-system-web' }); }
export function verifyToken(token: string, secret: string): AuthClaims {
  try { return claimsSchema.parse(jwt.verify(token, secret, { issuer: 'event-booking-system', audience: 'event-booking-system-web' })); }
  catch { throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required'); }
}
