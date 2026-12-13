# Event Booking System

Event Booking System is a full-stack ticket discovery, booking, and event administration platform built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Zod, JWT authentication, and PostgreSQL + Prisma.

## Architecture

- `frontend/` — React 19, TypeScript, Vite, Tailwind CSS, and React Router SPA
- `backend/` — Express, TypeScript, Zod validation, JWT authentication, Helmet/CORS security middleware, and Prisma/PostgreSQL persistence
- `backend/src/app.ts` — Composable Express application (`createApp`) with centralized error handling and optional static SPA serving
- `backend/src/server.ts` — Environment loading, runtime Prisma initialization (`resolveRuntimePrisma`), and HTTP server bootstrap on port `3000` (configurable via `PORT`)
- `backend/prisma/` — PostgreSQL schema (`schema.prisma`), versioned SQL migrations, and deterministic local development seed (`seed.ts`)
- `docs/` — Architecture notes (`architecture.md`), API contracts (`api-contracts.md`), and external discovery research (`external-discovery-research.md`)
- `prompts/` — Reserved for unedited AI chat-history exports (see `prompts/README.md`)
- `.github/workflows/ci.yml` — Continuous integration workflow

## Key Features & Business Rules

- **Authentication & Authorization**:
  - `POST /api/auth/register` and `POST /api/auth/login` with bcrypt password hashing (`bcryptjs`) and signed JWT bearer tokens.
  - Registration ignores any client-supplied role and always creates `CUSTOMER` accounts; password hashes and secrets are never returned.
- **Event Discovery & Admin Management**:
  - `GET /api/events` returns upcoming published events ordered soonest-first.
  - `GET /api/events/search` filters by `q` / `name`, `venue`, `category`, `city`, date range (`from`, `to`), and price range (`minPriceInr`, `maxPriceInr`).
  - `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, and `POST /api/events/:id/add-seats` require `ADMIN` privileges.
  - `eventCode` uniqueness is enforced on both create and update (`409 EVENT_CODE_IN_USE`).
  - Events that already have bookings cannot be deleted (`409 EVENT_HAS_BOOKINGS`).
- **Atomic Bookings & Cancellations**:
  - `POST /api/events/:id/book` accepts whole integer ticket counts (`>= 1`), rejects past events and insufficient seat requests, and uses a serializable database transaction with conditional inventory updates to prevent overselling under concurrency.
  - Booking records store user, event, ticket count, booking-time `ticketPriceInr` and `totalPriceInr` (`Decimal(12, 2)` in INR), UTC timestamps, and status (`CONFIRMED` / `CANCELLED`).
  - `GET /api/bookings/me` returns the signed-in user's bookings.
  - `POST /api/bookings/:id/cancel` allows only the booking owner (or an admin) to cancel before event start, restores seats exactly once, and rejects repeated cancellations.
- **Frontend**:
  - Public landing page, event exploration with multi-criteria search/filters, and event detail views with disabled booking CTAs when sold out or already started.
  - Customer registration/login with safe return-to-origin redirects, multi-step ticket booking flow, and My Bookings with cancellation support.
  - Admin Portal (`/admin`, `/admin/events`, `/admin/events/new`, `/admin/events/:eventId/edit`) for creating, editing, deleting, and adding seats to events.
  - Mobile app teaser honestly marks Android and iOS apps as **Coming Soon** with no placeholder store links.

## Prerequisites

- Node.js 20+ and npm 10+
- PostgreSQL 15+

## Local Setup

1. Copy `.env.example` to `.env` in the repository root:
   - Set `DATABASE_URL` to your PostgreSQL connection string.
   - Set `JWT_SECRET` to a random string of at least 32 characters.
   - Optionally configure `FRONTEND_ORIGIN`, `PORT` (defaults to `3000`), `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` (optional online checkout), `UPI_VPA` / `UPI_PAYEE_NAME` (optional server-side pre-fill for Direct UPI App links), and `TICKETMASTER_API_KEY`. With no keys set, checkout defaults to **Direct UPI App (`upi://pay`)** and **Pay at Venue / Counter** with no gateway errors.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate the Prisma client, apply migrations, and seed local development data:
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```
   > **Local seed data only:** `backend/prisma/seed.ts` seeds sample events and a local development admin (`admin@example.test` / `ChangeMe-Local-Only-2026`). Never run `db:seed` against production or reuse local credentials in live deployments.
4. Run in development:
   - Unified local build + Express server (port `3000`):
     ```bash
     npm run dev
     ```
   - Or run Vite HMR and Express separately (set `VITE_API_BASE_URL=http://localhost:3000` if using different ports):
     ```bash
     npm run dev:backend
     npm run dev:frontend
     ```

### Windows PowerShell note

If PowerShell blocks `npm.ps1`, invoke `npm.cmd` (e.g., `npm.cmd run db:migrate`, `npm.cmd test`).

## Deployment Notes (Render & Vercel)

- **Backend (Render)**:
  - Build command: `npm install && npm run build --workspace=backend`
  - Pre-deploy / Release command: `npm run db:deploy --workspace=backend`
  - Start command: `npm run start --workspace=backend`
  - Required env vars: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_ORIGIN`, `NODE_ENV=production`
- **Frontend (Vercel)**:
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Env var: `VITE_API_BASE_URL` pointing to your deployed backend origin (no secrets in `VITE_*` vars)

## Test Report

All automated checks below were executed and verified in the workspace:

| Check | Command | Result |
| --- | --- | --- |
| Frontend tests (Vitest + Testing Library) | `npm test --workspace=frontend` | Pass — 4 test files, 15 tests |
| Backend tests (Vitest + Supertest) | `npm test --workspace=backend` | Pass — 10 test files, 33 tests |
| Workspace typecheck | `npm run typecheck` | Pass (`frontend` + `backend`) |
| Workspace lint | `npm run lint` | Pass (`frontend` + `backend`) |
| Production build | `npm run build` | Pass (`frontend/dist` + `backend/dist`) |

> **Sandbox note**: PostgreSQL is not installed inside the AI Studio preview container. While all Prisma schema, SQL migrations, and seed scripts target PostgreSQL, live preview smoke tests against `http://127.0.0.1:3000` used `resolveRuntimePrisma()`'s preview fallback, and `prisma migrate deploy` / `db:seed` must still be run against your target PostgreSQL instance.

## My AI Usage

- **AI Tools Used**: AI coding assistants were used during planning, auditing, implementing backend/frontend fixes, writing regression/concurrency tests, and preparing documentation.
- **How AI Was Used**: Inspecting the imported codebase against the assessment requirements, fixing authorization and seat-allocation bugs (`add-seats`, `PUT /api/events/:id` `eventCode` checks, admin UI workflows, and React purity issues), adding automated Supertest and React Testing Library coverage, and verifying builds/lint/tests.
- **Reflection**: AI accelerated repetitive scaffolding, multi-file debugging, and test case authoring, while architectural boundaries, security invariants (role/ownership enforcement, transactional inventory locking), and final verification commands were reviewed and validated directly.

For assessment submission, export raw unedited AI session logs directly into `prompts/` before creating your submission repository or Git bundle.
