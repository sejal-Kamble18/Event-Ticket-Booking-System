# Event Booking System — API Contracts

All API JSON responses return `{ data, meta? }` on success, or `{ error: { code, message } }` on failure. Monetary fields are persisted as PostgreSQL `Decimal(12, 2)` INR values (serialized as decimal strings), and timestamps are stored and returned in UTC ISO-8601 format.

## Health

- `GET /health` → `200 { status: "ok" }`

## Authentication

- `POST /api/auth/register`
  - Body: `{ email, displayName, password }` (min 12 chars; any supplied role is ignored)
  - Response: `201 { data: { token, user } }`
- `POST /api/auth/login`
  - Body: `{ email, password }`
  - Response: `200 { data: { token, user } }`
- `GET /api/auth/me` *(Authenticated)* → `200 { data: user }`
- `PATCH /api/auth/me` *(Authenticated)* → `200 { data: user }`

## Events

- `GET /api/events`
  - Lists upcoming `PUBLISHED` events ordered by `startsAt ASC`.
  - Supports query parameters: `q`, `name`, `venue`, `category`, `city`, `from`, `to`, `minPriceInr`, `maxPriceInr`, `page`, `limit`.
  - Response: `200 { data: EventSummary[], meta: { page, limit, total } }`
- `GET /api/events/search`
  - Dedicated search/filter endpoint supporting the same combinable filters (`q`, `name`, `venue`, `category`, `city`, `from`, `to`, `minPriceInr`, `maxPriceInr`, `page`, `limit`).
- `GET /api/events/:id` → `200 { data: EventDetails }` (includes `ticketTypes`)
- `GET /api/events/:id/ticket-types` → `200 { data: TicketType[] }`
- `GET /api/events/mine` *(Authenticated)* → `200 { data: ManagedEventSummary[] }`
- `POST /api/events` *(Admin only)*
  - Body: `{ eventCode, name, venue, city?, category, startsAt, ticketPriceInr, seatsAvailable, description?, imageUrl?, status? }`
  - Enforces unique `eventCode` (`409 EVENT_CODE_IN_USE`).
  - Response: `201 { data: Event }`
- `PUT /api/events/:id` *(Admin only)*
  - Updates event details including `eventCode` (`409 EVENT_CODE_IN_USE` on duplicate).
  - Response: `200 { data: Event }`
- `DELETE /api/events/:id` *(Admin only)*
  - Rejects deletion if any bookings exist (`409 EVENT_HAS_BOOKINGS`).
  - Response: `204`
- `POST /api/events/:id/add-seats` *(Admin only)*
  - Body: `{ seats: number, ticketTypeId?: string }` (`seats >= 1`)
  - Atomically increments `event.seatsAvailable` and the target/primary `TicketType` capacity & availability.
  - Response: `200 { data: Event }`

## Bookings

- `POST /api/events/:id/book` *(Authenticated)*
  - Body: `{ tickets: number, ticketTypeId?: string }` (`tickets` whole integer `>= 1`)
  - Enforces `PUBLISHED` status, future `startsAt`, and available seat count inside a serializable transaction with atomic conditional `updateMany`.
  - Records `ticketPriceInr` and `totalPriceInr` at booking time and sets status `CONFIRMED`.
  - Response: `201 { data: Booking }`
- `GET /api/bookings/me` *(Authenticated)* → `200 { data: Booking[] }`
- `GET /api/bookings/:id` *(Booking owner or Admin)* → `200 { data: Booking }`
- `GET /api/bookings/organizer` *(Event owner or Admin)* → `200 { data: Booking[] }`
- `POST /api/bookings/:id/cancel` *(Booking owner or Admin)*
  - Allowed only before `event.startsAt` and only while status is `CONFIRMED`.
  - Sets `status = CANCELLED` and atomically restores `seatsAvailable` once.
  - Response: `200 { data: Booking }`

## Admin, Payments & External Discovery

- `GET /api/admin/overview` *(Admin only)*
- `GET /api/admin/users` *(Admin only)*
- `GET /api/admin/events` *(Admin only)*
- `GET /api/admin/bookings` *(Admin only)*
- `GET /api/admin/payments` *(Admin only)*
- `GET /api/payments/config` → `200 { data: { razorpayConfigured, upiConfigured, upiVpa?, upiPayeeName?, availableMethods } }` (always includes `'UPI_DIRECT'` and `'PAY_AT_VENUE'` so checkout works with zero gateway keys; includes `'RAZORPAY'` when `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` are set, and pre-fills `upiVpa` when `UPI_VPA` is set)
- `POST /api/payments/orders`, `POST /api/payments/verify`, `POST /api/webhooks/razorpay` (requires server-side Razorpay secrets)
- `GET /api/external-events` (server-side Ticketmaster Discovery adapter when `TICKETMASTER_API_KEY` is configured)
