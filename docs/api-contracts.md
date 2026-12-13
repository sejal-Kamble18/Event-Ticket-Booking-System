# Frontend API Contract Requirements

## Current status

The M1 API only exposes `GET /health`. The frontend checks `GET /api/events?limit=6` through a centralized typed client and truthfully displays an unavailable state until this contract exists. It does not contain fixture events or a mock API.

## Public event discovery

`GET /api/events`

- Query: `q`, `category`, `city`, `from`, `to`, `minPriceInr`, `maxPriceInr`, `page`, `limit`
- Response: `{ data: EventSummary[], meta: { page, limit, total } }`
- `EventSummary`: `id`, `name`, `startsAt` (UTC ISO-8601), `venue`, `city`, `category`, `imageUrl?`, `ticketPriceInr?` (decimal string), `seatsAvailable`

`GET /api/events/:id` must return the event description, ticket tiers, published availability, and booking eligibility. The frontend must never infer inventory or price.

## Identity and protected actions

The following contracts are required before their respective screens can become active: registration/login with a bearer token, current profile, event creation and ownership-scoped event updates, booking creation, current-user bookings, and cancellation. Payment confirmation must be server-verified after Razorpay Checkout and must never trust a browser callback.

## External discovery

Ticketmaster's Discovery API is a potential backend-only provider: it requires an API key, uses the `apikey` query parameter, and applies request quotas. Any provider key belongs exclusively in the backend environment; the frontend only consumes Event Booking System API responses. See the official [Discovery API documentation](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/).
