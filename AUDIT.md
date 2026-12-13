# Project Audit — 13 December 2026

## Scope and evidence

This audit distinguishes the user's explicit requirements from the two supplied PDFs. The PDFs could not be independently extracted in this environment: no PDF CLI is available and Word requires an account sign-in before opening the files. The findings below therefore use the user's transcribed assessment requirements as the acceptance checklist and cite repository evidence. PDF-specific claims must be verified once their content can be read without authenticating to Office.

Commands run:

| Command | Result |
| --- | --- |
| `frontend: npm.cmd run lint` | Pass |
| `frontend: npm.cmd run typecheck` | **Fail** — duplicate `brand` import in `src/lib/format.ts` |
| `frontend: npm.cmd test` | **Fail** — same transform error; 2 of 3 suites load |
| `frontend: npm.cmd run test:coverage` | **Fail** — same transform error |
| `frontend: npm.cmd run build` | **Fail** — same TypeScript error |
| `backend: npm.cmd run lint` | Pass |
| `backend: npm.cmd run typecheck` | Pass |
| `backend: npm.cmd test` | Pass — 9 suites, 28 tests |
| `backend: npm.cmd run build` | Pass |
| `backend: npm.cmd run test:coverage` | Pass, but 52.18% statements / 36.04% branches / 61.22% functions / 53.39% lines |
| `backend: npm.cmd run dev` | Pass — API listens on port 4000 |
| `frontend: npm.cmd run dev` | Existing Vite process owns port 5173; its dependency scan then fails on the duplicate import |

## Findings

| Requirement | Status | Evidence | Fix needed |
| --- | --- | --- | --- |
| PostgreSQL through Prisma | Done | `backend/prisma/schema.prisma` uses `provider = "postgresql"`. | Keep integration coverage against a real test database. |
| Prisma migrations | Partial | Three migrations exist under `backend/prisma/migrations`. | Apply and test migrations in CI against PostgreSQL. |
| Seed script: admin and category/past/sold-out sample events | Missing | No `prisma/seed.*` file or `db:seed` package script. | Add deterministic seed and document credentials. |
| Registration/login with bcrypt and JWT; ignore body role | Done | `backend/src/routes/auth.ts`, `auth/passwords.ts`, `auth/tokens.ts`; registration schema has no role. | Add DB-backed integration coverage. |
| Required `GET /api/events` upcoming sorted | Done | `events.ts` applies published/upcoming filter and soonest ordering by default. | Test against PostgreSQL. |
| Required `GET /api/events/search` combinable filters | Broken | Filters live on `GET /api/events`; no `/api/events/search` route. | Implement documented endpoint or align contract only if assessment permits. |
| Required admin-only POST/PUT/DELETE events and add-seats | Broken | `events.ts` only requires authentication and allows owners; `POST /api/events` is not admin-only. | Split organizer APIs from admin-only platform event APIs, preserving the approved extension. |
| Event code uniqueness on create and update | Partial | Unique database field and P2002 -> 409 exist; update schema omits `eventCode`. | Allow controlled update and cover its 409 outcome. |
| Required event categories and integer-cent pricing | Partial | `category` is unconstrained string; price is PostgreSQL `Decimal(12,2)` INR, not integer cents. | Resolve the assessment's canonical money model and enforce categories. |
| Whole-ticket validation and unchanged inventory on invalid booking | Partial | Zod integer/minimum validation and transaction exist in `bookings.ts`. | Add real DB regression tests for invalid input/no mutation. |
| Past/sold-out booking prevention | Done | `domain/booking-policy.ts`, conditional inventory update in `bookings.ts`. | Add end-to-end coverage. |
| Booking fields, ownership, cancellation and seat restoration | Partial | `Booking` model and cancellation transaction implement most rules. Admin may cancel any booking; no explicit test of each edge. | Confirm policy and add ownership/double-cancel/restoration tests. |
| Atomic booking/cancellation and concurrency proof | Partial | Serializable transactions and conditional `updateMany` are present. | Add a real PostgreSQL concurrent-booking test proving no oversell. |
| Standard error shape/statuses/central handler/Zod/layers | Partial | `http/errors.ts`, `AppError`, and route-local Zod exist. No controller/service/repository layers; validation maps to 400 rather than defined 422. | Introduce feature layers and consistent 422 policy where required. |
| Event-scoped organizer extension | Partial | Ownership checks, `/api/events/mine`, attendee listing and dashboard exist. No `ORGANIZER` role or separate `/api/organizer` API namespace. | Formalize event-scoped permission model and routes. |
| Ticket code, QR endpoint, check-in and scanner | Missing | No ticket code/QR/check-in/scanner files or routes. | Add persisted unique ticket code, QR rendering, check-in authorization and UI. |
| Razorpay initiation, signature verification and webhooks | Partial | `payments.ts`, `webhooks.ts`, `payments/razorpay.ts`; signature unit tests exist. | Make payment/booking lifecycle coherent and add provider-safe integration tests. |
| Refunds | Missing | README and help UI explicitly say refunds unavailable. | Implement authorized refund workflow and webhook reconciliation. |
| Genuine Indian external discovery with authorized links | Partial | Ticketmaster adapter links externally, but README says Indian coverage is unsupported and a key is required. | Verify and integrate a provider with documented India coverage; retain external-only booking links. |
| Auth forms, protected routes and return-to-origin | Partial | `AuthPage`, `AuthProvider`, redirect query usage. | Add route guard tests and completion behavior. |
| Auth-aware navbar and logo/favicon | Partial | Landing navbar and `public/favicon.svg` exist. | Verify all auth states and application screens after frontend compiles. |
| Reference landing page sections | Partial | `features/landing/*` contains hero, mosaic, steps, category grid, discovery, organizer CTA, FAQ and footer. | Browser-compare only after build succeeds; mobile-app section must remain truthful. |
| Explore filters and ticket-stub availability cards | Partial | `DiscoveryPages.tsx`, `EventArea.tsx`, event cards exist. | Verify actual API filtering and visual/accessible behavior. |
| Booking stepper/live total/clear sold-out/start labels | Partial | `TicketBookingPage.tsx`, booking API. | Add tests and browser verification. |
| My Tickets QR/download/cancellation badges | Partial | Booking pages and downloadable HTML pass exist; no actual QR source/endpoint. | Implement QR and verify allowed cancellation UI. |
| Four-step wizard, organizer dashboard, scanner, admin CRUD/add seats | Partial | Event form/dashboard/admin views exist; no scanner, backend permissions conflict, add-seats rejects ticket-type events. | Complete missing flows and test against API. |
| Loading/empty/error/toasts/accessibility/responsive | Partial | `EventCardSkeleton.tsx` and several empty/error views exist. | Add app error boundary, consistent toast system, keyboard/AA/mobile test coverage. |
| TanStack Query and stale-inventory refresh | Missing | `frontend/package.json` has no TanStack Query dependency; client uses direct API calls. | Add only if already available/authorized, then invalidate event/booking data after mutations. |
| LazyMotion and reduced-motion animation | Partial | `features/landing/motion.tsx` uses `LazyMotion`; landing motion components exist. | Verify all stated interactions and reduced-motion behavior in browser. |
| Frontend runtime/type/build health | Broken | Duplicate import at `frontend/src/lib/format.ts:1` and `:123` blocks typecheck, build, Vite scan, tests and coverage. | Write a regression test, remove duplicate import, then rerun all frontend checks. |
| Backend test coverage target (90%) | Broken | `backend/coverage/index.html` reports 52.18% statements and 36.04% branches. | Add meaningful unit/integration/concurrency tests and enforce thresholds. |
| Documentation, setup, screenshots, test report, AI usage | Partial | README has baseline setup and AI section but instructs dependency installation; no seed credentials, screenshots, current report, or final feature truthfulness. | Update only after implementation/verification is complete. |
| Git/TDD commits | Missing | No audit-phase commits were created; commit history not altered. | Make user-approved, atomic commits only after each red/green/refactor stage, including required trailer. |

## Priority order for Phase 2

1. Add a regression test for and fix the duplicate frontend import; restore build/test/coverage.
2. Add the seed path and database-backed test harness; repair required route and authorization mismatches.
3. Prove inventory/cancellation correctness with concurrency tests and close missing ticket/check-in/refund workflows.
4. Complete API-client state management, route guards, QR/scanner UI and accessible responsive verification.
5. Verify every route visually at 375px, 768px and 1440px, then update README and this audit with measured evidence.
