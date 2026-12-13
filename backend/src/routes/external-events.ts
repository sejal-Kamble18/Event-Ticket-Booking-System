import { Router } from "express";
import { z } from "zod";
import { AppError } from "../http/app-error.js";
import {
  discoverTicketmasterEvents,
  isSupportedTicketmasterCountry,
} from "../discovery/ticketmaster.js";

const querySchema = z.object({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  countryCode: z.string().trim().toUpperCase().length(2).default("US"),
  limit: z.coerce.number().int().min(1).max(20).default(12),
});

export function externalEventsRouter(ticketmasterApiKey?: string): Router {
  const router = Router();
  router.get("/", async (request, response, next) => {
    try {
      const input = querySchema.parse(request.query);
      if (!isSupportedTicketmasterCountry(input.countryCode)) {
        throw new AppError(
          422,
          "UNSUPPORTED_COUNTRY",
          "External event listings are not verified for this country",
        );
      }
      if (!ticketmasterApiKey)
        throw new AppError(
          503,
          "EXTERNAL_DISCOVERY_UNAVAILABLE",
          "External discovery is not configured",
        );
      const events = await discoverTicketmasterEvents(ticketmasterApiKey, {
        countryCode: input.countryCode,
        limit: input.limit,
        ...(input.q ? { q: input.q } : {}),
        ...(input.city ? { city: input.city } : {}),
        ...(input.category ? { category: input.category } : {}),
      });
      response.json({
        data: events,
        meta: {
          provider: "Ticketmaster",
          booking: "external",
          countryCode: input.countryCode,
        },
      });
    } catch (error) {
      next(
        error instanceof z.ZodError
          ? new AppError(
              400,
              "VALIDATION_ERROR",
              "External discovery query is invalid",
            )
          : error,
      );
    }
  });
  return router;
}
