# Event Ticket Booking System

EventBookings is a full-stack event ticket platform being delivered incrementally. This repository currently contains **M1: Foundation** only: a responsive React shell, a hardened Express API baseline, PostgreSQL/Prisma configuration, test infrastructure and CI. Authentication, event management, bookings, inventory, payments and dashboards are intentionally deferred.

## Architecture

- `frontend/` - React, TypeScript, Vite, Tailwind CSS and React Router
- `backend/` - Express, TypeScript, Zod environment validation and Prisma/PostgreSQL boundary
- `backend/src/app.ts` - composable HTTP application; no listening side effects
- `backend/src/server.ts` - environment loading and process bootstrap
- `docs/` - architecture decisions and delivery notes
- `prompts/` - reserved for unedited AI chat-history exports required by the assessment
- `.github/workflows/` - CI checks

## Prerequisites

- Node.js 20+ and npm 10+
- PostgreSQL 15+ (a running database is not needed for the M1 health endpoint, but is required before migrations in later milestones)

## Setup

1. Copy `.env.example` to `.env`.
2. Update `DATABASE_URL` for a local PostgreSQL database and replace `JWT_SECRET` with a random secret of at least 32 characters. JWT is reserved for M2; the value is validated now so deployments fail closed.
3. Install packages: `npm install`
4. Generate the Prisma client: `npm run db:generate`
5. Start the API: `npm run dev:backend` (health check: `GET http://localhost:4000/health`)
6. In another terminal, start the frontend: `npm run dev:frontend`

### Windows PowerShell note

If PowerShell reports that `npm.ps1` cannot run because script execution is disabled, the project is not failing to start. Invoke the Windows command shim instead, without changing execution policy:

```powershell
npm.cmd run dev
```

Use the same `npm.cmd` prefix for the other npm scripts in that PowerShell session, for example `npm.cmd run lint`.

## Verification commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## M1 decisions and approved extensions

The assessment calls event creation “Admin only.” The product direction explicitly extends that model: every registered user will own and manage their events, with organizer privileges scoped to those events and a global platform administrator. This is documented as a future authorization design; M1 implements no user, event or booking features.

Money will be stored as PostgreSQL `Decimal` values in INR; time will use UTC timestamps. Razorpay Checkout, including UPI where enabled, is the planned payment adapter. These are architecture commitments only, not M1 features.

## My AI Usage

I used OpenAI Codex to inspect the assessment and supplied UI reference, plan the M1 architecture, write tests before implementation, scaffold the code, and run verification commands. I reviewed its output against the assessment scope and retained only M1 work. It accelerated repetitive foundation work while the scope, product decisions and final validation remained deliberate engineering choices.

The assessment requires the complete unedited history of every AI session to be kept in `prompts/`. Export this session directly from the AI tool into that folder before submission; do not summarize, edit or convert it. Do not commit secrets or personal information.
