# M1 Architecture Decisions

## Boundaries

The frontend and backend are independent npm workspaces. The API application is composed in `createApp()` and the server process only starts in `server.ts`, enabling isolated HTTP tests.

## Deferred domain design

M1 does not create authentication, event, booking, payment or dashboard code. Later migrations will introduce event ownership, customer accounts, event-scoped organizer authorization and a global platform-admin role. Prices will use Prisma `Decimal` backed by PostgreSQL numeric fields, timestamps UTC, and payment processing behind a Razorpay adapter.

## Security baseline

Environment values are Zod-validated at startup. The API disables Express identification headers, sets security headers through Helmet, bounds JSON request bodies, rejects cross-origin browser access by default, and returns non-sensitive standardized errors.
