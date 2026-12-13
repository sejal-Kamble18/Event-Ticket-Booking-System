import { z } from "zod";
import { AppError } from "../http/app-error.js";

const discoveryResponseSchema = z.object({
  _embedded: z
    .object({
      events: z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            url: z.string().url(),
            dates: z.object({
              start: z.object({
                dateTime: z.string().optional(),
                localDate: z.string().optional(),
              }),
            }),
            images: z
              .array(
                z.object({
                  url: z.string().url(),
                  ratio: z.string().optional(),
                  width: z.number().optional(),
                }),
              )
              .optional(),
            classifications: z
              .array(
                z.object({
                  segment: z.object({ name: z.string().optional() }).optional(),
                }),
              )
              .optional(),
            _embedded: z
              .object({
                venues: z
                  .array(
                    z.object({
                      name: z.string().optional(),
                      city: z
                        .object({ name: z.string().optional() })
                        .optional(),
                    }),
                  )
                  .optional(),
              })
              .optional(),
          }),
        )
        .default([]),
    })
    .optional(),
});

export type ExternalEvent = {
  id: string;
  name: string;
  startsAt?: string;
  venue?: string;
  city?: string;
  category?: string;
  imageUrl?: string;
  ticketUrl: string;
  provider: "Ticketmaster";
};

export const ticketmasterSupportedCountries = [
  "US",
  "CA",
  "MX",
  "AU",
  "NZ",
  "GB",
  "IE",
] as const;
export type TicketmasterCountryCode =
  (typeof ticketmasterSupportedCountries)[number];

export function isSupportedTicketmasterCountry(
  countryCode: string,
): countryCode is TicketmasterCountryCode {
  return ticketmasterSupportedCountries.some(
    (supportedCountry) => supportedCountry === countryCode,
  );
}

export async function discoverTicketmasterEvents(
  apiKey: string,
  input: {
    q?: string;
    city?: string;
    category?: string;
    countryCode: TicketmasterCountryCode;
    limit: number;
  },
): Promise<ExternalEvent[]> {
  const query = new URLSearchParams({
    apikey: apiKey,
    countryCode: input.countryCode,
    size: String(input.limit),
  });
  if (input.q) query.set("keyword", input.q);
  if (input.city) query.set("city", input.city);
  if (input.category) query.set("classificationName", input.category);

  const response = await fetch(
    `https://app.ticketmaster.com/discovery/v2/events.json?${query.toString()}`,
    { headers: { Accept: "application/json" } },
  );
  if (response.status === 401 || response.status === 403)
    throw new AppError(
      503,
      "EXTERNAL_DISCOVERY_UNAVAILABLE",
      "External discovery credentials are not accepted",
    );
  if (!response.ok)
    throw new AppError(
      502,
      "EXTERNAL_DISCOVERY_UNAVAILABLE",
      "External event discovery is temporarily unavailable",
    );

  const payload = discoveryResponseSchema.safeParse(await response.json());
  if (!payload.success)
    throw new AppError(
      502,
      "EXTERNAL_DISCOVERY_UNAVAILABLE",
      "External event discovery returned an unexpected response",
    );
  return (payload.data._embedded?.events ?? []).map((event) => {
    const venue = event._embedded?.venues?.[0];
    const image =
      event.images?.find((candidate) => candidate.ratio === "16_9") ??
      event.images?.[0];
    return {
      id: event.id,
      name: event.name,
      ...(event.dates.start.dateTime
        ? { startsAt: event.dates.start.dateTime }
        : event.dates.start.localDate
          ? { startsAt: event.dates.start.localDate }
          : {}),
      ...(venue?.name ? { venue: venue.name } : {}),
      ...(venue?.city?.name ? { city: venue.city.name } : {}),
      ...(event.classifications?.[0]?.segment?.name
        ? { category: event.classifications[0].segment.name }
        : {}),
      ...(image?.url ? { imageUrl: image.url } : {}),
      ticketUrl: event.url,
      provider: "Ticketmaster" as const,
    };
  });
}
