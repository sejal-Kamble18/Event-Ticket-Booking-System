# External Event Discovery Research

Research was completed on 13 December 2026 using official provider documentation.

## Decision

Ticketmaster Discovery API is the only provider adapter implemented. Its public documentation explicitly names the United States, Canada, Mexico, Australia, New Zealand, the United Kingdom and Ireland as markets, and describes additional European coverage without publishing a complete country list on the overview page. India is not named in the current coverage documentation, and live Indian results cannot be verified without an authorized API key; India is therefore reported as unsupported rather than being presented as covered. The adapter only queries the explicitly documented markets, is server-only, requires `TICKETMASTER_API_KEY`, validates provider responses and exposes provider-authorized ticket URLs as external links. It never creates Event Booking System bookings for third-party inventory. Until a developer key is configured, supported-country requests return a truthful `503 EXTERNAL_DISCOVERY_UNAVAILABLE` response rather than fabricated listings.

## Ticketmaster Discovery API

Ticketmaster's official Discovery API is authenticated with an `apikey` query parameter. Its documentation describes event, venue, attraction, and classification search, plus images and authorized external ticket URLs. The public API documentation publishes request quotas (5,000 calls per day); it does not publish a separate per-call price on the pages reviewed, so no pricing or commercial-use entitlement is assumed. The Discovery API guide lists a default rate of 5 requests per second, while the FAQ states 2 requests per second; this implementation plans against the stricter 2 requests per second. The general terms require compliance with Ticketmaster terms, removal of requested event content within 24 hours, reasonable rather than indefinite caching, and forbid deriving revenue from API use except as separately allowed (for example through the affiliate program). India is not explicitly named in the current country coverage overview, so no Indian external coverage is claimed. Registration: <https://developer.ticketmaster.com/>. Required backend-only variable: `TICKETMASTER_API_KEY`.

Sources: [Discovery API v2](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/), [Ticketmaster FAQ](https://developer.ticketmaster.com/support/faq/), [General Terms of Use](https://developer.ticketmaster.com/support/terms-of-use/).

## Eventbrite API

Eventbrite's official documentation says that its public event-search endpoint was shut down in 2019. It cannot meet this application's public discovery requirement.

Source: [Eventbrite Event Search deprecation](https://www.eventbrite.com/platform/docs/by-location).

## Google Places

Google Places has global availability, including India pricing, and server-side text/nearby place search. It is a venue/place API—not a ticketed event discovery API—so it can support venue autocomplete later but cannot supply bookable event listings. It requires a Google Cloud project with billing and an API key; its usage restrictions and attribution obligations must be reviewed before adoption. Required backend-only variable if approved: `GOOGLE_MAPS_API_KEY`.

Sources: [Places API overview](https://developers.google.com/maps/documentation/places/web-service/op-overview/), [usage and billing](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing).

## Required next step

Add a valid development `TICKETMASTER_API_KEY` to the local backend `.env`, then verify real results for each enabled market before enabling the discovery surface in production. India must remain marked unsupported until official coverage is documented or a provider with verified Indian event inventory is selected. Add request throttling before significant traffic; any caching must comply with provider terms. External listings must remain external-only links.
