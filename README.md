# Event Booking System

Event Booking System is a full-stack event booking platform with account authentication, event discovery, ticket inventory, booking management and organizer dashboards.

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
- PostgreSQL 15+ (required for event, booking, authentication and organizer APIs)

## Setup

1. Copy `.env.example` to `.env`.
2. Update `DATABASE_URL` for a local PostgreSQL database and replace `JWT_SECRET` with a random secret of at least 32 characters.
3. Install packages: `npm install`
4. Generate the Prisma client: `npm.cmd run db:generate --workspace=backend`
5. Apply development migrations: `npm.cmd run db:migrate --workspace=backend`
6. Populate only a local development database: `npm.cmd run db:seed --workspace=backend`
6. Start the API: `npm run dev:backend` (health check: `GET http://localhost:4000/health`)
7. In another terminal, start the frontend: `npm run dev:frontend`

The frontend defaults to `http://localhost:4000` for its API base URL. To use another local API origin, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`. Only an API origin belongs there; never expose database, JWT, Razorpay, or event-provider credentials in frontend environment variables.

### Windows PowerShell note

If PowerShell reports that `npm.ps1` cannot run because script execution is disabled, the project is not failing to start. Invoke the Windows command shim instead, without changing execution policy:

```powershell
npm.cmd run dev
```

Use the same `npm.cmd` prefix for the other npm scripts in that PowerShell session, for example `npm.cmd run lint`.

### Prisma commands

The root `.env` is the only local environment file. Backend Prisma scripts explicitly load it with Node's `--env-file=../.env`, so run these commands from the repository root or through the backend workspace without copying credentials to `backend/.env`:

```powershell
npm.cmd run db:generate --workspace=backend
npm.cmd run db:migrate --workspace=backend
npm.cmd run db:seed --workspace=backend
npm.cmd run db:studio --workspace=backend
```

For a deployment environment, set `DATABASE_URL` through the platform's environment configuration and run `npm.cmd run db:deploy --workspace=backend`. Do not run development migrations, seed data, or Studio against a production database.

## Verification commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Implemented workflows and limits

- Registered users can create and manage events, define ticket types, publish event pages and review bookings. Ticket capacity is enforced by the backend.
- Attendees can discover platform events, book tickets and manage their bookings. Google sign-in and password reset are not available.
- The automated floating assistant is named Buddy. It explains implemented workflows but is not human support and cannot access account or payment data.
- Mobile apps are not available yet. Demo scheduling, a human support ticket channel, refunds and organizer payouts or payout timelines are not provided.
- Razorpay checkout requires server-side provider configuration. Booking metrics are available to organizers, but they do not represent a payout schedule.

## API integration status

The frontend includes typed API clients and honest loading, empty, unsupported-country and service-error states. The backend provides authentication, platform event and booking routes, organizer dashboards and optional Razorpay checkout. PostgreSQL must be reachable and credentials valid before these database-backed APIs can run. Database connection failures return `503 DATABASE_UNAVAILABLE`.

External listings use the server-only Ticketmaster Discovery API when configured. Its published market coverage does not verify India, so external Indian listings are explicitly unsupported; supported countries still require a backend-only `TICKETMASTER_API_KEY`. External events link to the original provider and are never booked through this application. Provider research is documented in [`docs/external-discovery-research.md`](docs/external-discovery-research.md), and API contracts are in [`docs/api-contracts.md`](docs/api-contracts.md).

## My AI Usage

I used OpenAI Codex to inspect the assessment and supplied UI reference, plan the M1 architecture, write tests before implementation, scaffold the code, and run verification commands. I reviewed its output against the assessment scope and retained only M1 work. It accelerated repetitive foundation work while the scope, product decisions and final validation remained deliberate engineering choices.

The assessment requires the complete unedited history of every AI session to be kept in `prompts/`. Export this session directly from the AI tool into that folder before submission; do not summarize, edit or convert it. Do not commit secrets or personal information.
