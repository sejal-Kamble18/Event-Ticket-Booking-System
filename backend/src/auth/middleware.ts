import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../http/app-error.js';
import { type AuthClaims, verifyToken } from './tokens.js';

export type AuthenticatedRequest = Request & { auth?: AuthClaims };
export function requireAuth(secret: string) { return (request: Request, _response: Response, next: NextFunction): void => { const [scheme, token] = request.header('authorization')?.split(' ') ?? []; if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication is required')); try { (request as AuthenticatedRequest).auth = verifyToken(token, secret); next(); } catch (error) { next(error); } }; }
export function requireAdmin(request: Request, _response: Response, next: NextFunction): void { if ((request as AuthenticatedRequest).auth?.role !== 'ADMIN') return next(new AppError(403, 'FORBIDDEN', 'Administrator permission is required')); next(); }
