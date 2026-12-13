import {
  BookingStatus,
  EventStatus,
  Prisma,
  type PrismaClient,
} from "@prisma/client";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { type AuthenticatedRequest, requireAdmin, requireAuth } from "../auth/middleware.js";
import { AppError } from "../http/app-error.js";

const optionalImageUrl = z
  .union([z.string().trim().url().max(2000), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value ? value : null));

const ticketTypeSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
  priceInr: z.coerce.number().positive().max(10_000_000),
  capacity: z.coerce.number().int().min(1).max(1_000_000),
});

const eventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{4,24}$/),
  name: z.string().trim().min(3).max(180),
  description: z.string().trim().max(5000).optional(),
  imageUrl: optionalImageUrl,
  venue: z.string().trim().min(2).max(180),
  city: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  startsAt: z.coerce.date(),
  ticketPriceInr: z.coerce.number().positive().max(10_000_000),
  seatsAvailable: z.coerce.number().int().min(0).max(1_000_000),
  status: z.nativeEnum(EventStatus).optional(),
  ticketTypes: z.array(ticketTypeSchema).min(1).max(10).optional(),
});
const eventUpdateSchema = eventSchema.partial();
const searchSchema = z.object({
  q: z.string().trim().max(120).optional(),
  venue: z.string().trim().max(180).optional(),
  category: z.string().trim().max(80).optional(),
  city: z.string().trim().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPriceInr: z.coerce.number().nonnegative().optional(),
  maxPriceInr: z.coerce.number().nonnegative().optional(),
  sort: z
    .enum(["soonest", "popular", "price_asc", "price_desc"])
    .default("soonest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export function eventsRouter(prisma: PrismaClient, jwtSecret: string): Router {
  const router = Router();
  const listPublishedEvents: RequestHandler = async (
    request,
    response,
    next,
  ) => {
    try {
      const input = searchSchema.parse(request.query);
      const where = buildSearchWhere(input);
      const orderBy = buildOrderBy(input.sort);
      const [events, total] = await prisma.$transaction([
        prisma.event.findMany({
          where,
          orderBy,
          skip: (input.page - 1) * input.limit,
          take: input.limit,
        }),
        prisma.event.count({ where }),
      ]);
      response.json({
        data: events,
        meta: { page: input.page, limit: input.limit, total },
      });
    } catch (error) {
      next(asRequestError(error));
    }
  };

  router.get(
    "/mine",
    requireAuth(jwtSecret),
    async (request, response, next) => {
      try {
        const auth = (request as AuthenticatedRequest).auth!;
        const where = auth.role === "ADMIN" ? {} : { ownerId: auth.sub };
        const events = await prisma.event.findMany({
          where,
          include: {
            bookings: {
              select: { tickets: true, totalPriceInr: true, status: true },
            },
          },
          orderBy: { startsAt: "asc" },
        });
        const summarized = events.map(({ bookings, ...event }) => {
          const confirmed = bookings.filter(
            (b) => b.status === BookingStatus.CONFIRMED,
          );
          const ticketsSold = confirmed.reduce((sum, b) => sum + b.tickets, 0);
          const revenue = confirmed.reduce(
            (sum, b) => sum + Number(b.totalPriceInr),
            0,
          );
          return {
            ...event,
            confirmedBookingsCount: confirmed.length,
            ticketsSold,
            revenueInr: revenue.toFixed(2),
          };
        });
        response.json({ data: summarized });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.get("/search", listPublishedEvents);
  router.get("/", listPublishedEvents);

  router.get(
    "/:id/manage",
    requireAuth(jwtSecret),
    async (request, response, next) => {
      try {
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        const ticketTypes = await prisma.ticketType.findMany({
          where: { eventId: event.id },
          orderBy: { sortOrder: "asc" },
        });
        response.json({ data: { ...event, ticketTypes } });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.get(
    "/:id/bookings",
    requireAuth(jwtSecret),
    async (request, response, next) => {
      try {
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        const bookings = await prisma.booking.findMany({
          where: { eventId: event.id },
          include: {
            user: { select: { id: true, displayName: true, email: true } },
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
          },
          orderBy: { createdAt: "desc" },
        });
        response.json({ data: bookings });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.get("/:id/ticket-types", async (request, response, next) => {
    try {
      const event = await prisma.event.findFirst({
        where: { id: request.params.id, status: EventStatus.PUBLISHED },
        select: { id: true },
      });
      if (!event) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
      const ticketTypes = await prisma.ticketType.findMany({
        where: { eventId: event.id },
        orderBy: { sortOrder: "asc" },
      });
      response.json({ data: ticketTypes });
    } catch (error) {
      next(asRequestError(error));
    }
  });

  router.put(
    "/:id/ticket-types",
    requireAuth(jwtSecret),
    async (request, response, next) => {
      try {
        const input = z
          .object({ ticketTypes: z.array(ticketTypeSchema).min(1).max(10) })
          .parse(request.body);
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        const confirmedBookings = await prisma.booking.count({
          where: { eventId: event.id, status: BookingStatus.CONFIRMED },
        });
        if (confirmedBookings > 0)
          throw new AppError(
            409,
            "TICKET_TYPES_LOCKED",
            "Ticket types cannot change after confirmed bookings exist",
          );
        const seatsAvailable = input.ticketTypes.reduce(
          (total, ticketType) => total + ticketType.capacity,
          0,
        );
        await prisma.$transaction([
          prisma.ticketType.deleteMany({ where: { eventId: event.id } }),
          prisma.ticketType.createMany({
            data: input.ticketTypes.map((ticketType, index) => ({
              eventId: event.id,
              name: ticketType.name,
              ...(ticketType.description
                ? { description: ticketType.description }
                : {}),
              priceInr: new Prisma.Decimal(ticketType.priceInr),
              capacity: ticketType.capacity,
              seatsAvailable: ticketType.capacity,
              sortOrder: index,
            })),
          }),
          prisma.event.update({
            where: { id: event.id },
            data: { seatsAvailable },
          }),
        ]);
        const ticketTypes = await prisma.ticketType.findMany({
          where: { eventId: event.id },
          orderBy: { sortOrder: "asc" },
        });
        response.json({ data: ticketTypes });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.get("/:id", async (request, response, next) => {
    try {
      const event = await prisma.event.findFirst({
        where: { id: request.params.id, status: EventStatus.PUBLISHED },
        include: { ticketTypes: { orderBy: { sortOrder: "asc" } } },
      });
      if (!event) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
      response.json({ data: event });
    } catch (error) {
      next(asRequestError(error));
    }
  });

  router.post("/", requireAuth(jwtSecret), requireAdmin, async (request, response, next) => {
    try {
      const input = eventSchema.parse(request.body);
      if (input.startsAt <= new Date())
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Events must start in the future",
        );
      const event = await prisma.$transaction(async (transaction) => {
        const ticketTypes = input.ticketTypes ?? [
          {
            name: "General Admission",
            priceInr: input.ticketPriceInr,
            capacity: input.seatsAvailable,
          },
        ];
        const created = await transaction.event.create({
          data: {
            ...toCreateData(input, (request as AuthenticatedRequest).auth!.sub),
            seatsAvailable: ticketTypes.reduce(
              (total, ticketType) => total + ticketType.capacity,
              0,
            ),
          },
        });
        await transaction.ticketType.createMany({
          data: ticketTypes.map((ticketType, index) => ({
            eventId: created.id,
            name: ticketType.name,
            ...(ticketType.description
              ? { description: ticketType.description }
              : {}),
            priceInr: new Prisma.Decimal(ticketType.priceInr),
            capacity: ticketType.capacity,
            seatsAvailable: ticketType.capacity,
            sortOrder: index,
          })),
        });
        return created;
      });
      response.status(201).json({ data: event });
    } catch (error) {
      next(asRequestError(error));
    }
  });

  router.put(
    "/:id",
    requireAuth(jwtSecret),
    requireAdmin,
    async (request, response, next) => {
      try {
        const input = eventUpdateSchema.parse(request.body);
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        const { ticketTypes, ...eventInput } = input;
        const updated = await prisma.$transaction(async (transaction) => {
          if (ticketTypes) {
            const confirmedBookings = await transaction.booking.count({
              where: { eventId: event.id, status: BookingStatus.CONFIRMED },
            });
            if (confirmedBookings > 0) {
              throw new AppError(
                409,
                "TICKET_TYPES_LOCKED",
                "Ticket types cannot change after confirmed bookings exist",
              );
            }
          }

          const eventData = toUpdateData(eventInput);
          if (ticketTypes) {
            const firstTicketType = ticketTypes[0];
            if (!firstTicketType)
              throw new AppError(
                400,
                "VALIDATION_ERROR",
                "At least one ticket type is required",
              );
            eventData.ticketPriceInr = new Prisma.Decimal(
              firstTicketType.priceInr,
            );
            eventData.seatsAvailable = ticketTypes.reduce(
              (total, ticketType) => total + ticketType.capacity,
              0,
            );
          }
          await transaction.event.update({
            where: { id: event.id },
            data: eventData,
          });

          if (!ticketTypes)
            return transaction.event.findUniqueOrThrow({
              where: { id: event.id },
            });
          await transaction.ticketType.deleteMany({
            where: { eventId: event.id },
          });
          await transaction.ticketType.createMany({
            data: ticketTypes.map((ticketType, index) => ({
              eventId: event.id,
              name: ticketType.name,
              ...(ticketType.description
                ? { description: ticketType.description }
                : {}),
              priceInr: new Prisma.Decimal(ticketType.priceInr),
              capacity: ticketType.capacity,
              seatsAvailable: ticketType.capacity,
              sortOrder: index,
            })),
          });
          return transaction.event.findUniqueOrThrow({
            where: { id: event.id },
            include: { ticketTypes: { orderBy: { sortOrder: "asc" } } },
          });
        });
        response.json({ data: updated });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.delete(
    "/:id",
    requireAuth(jwtSecret),
    requireAdmin,
    async (request, response, next) => {
      try {
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        await prisma.event.delete({ where: { id: event.id } });
        response.status(204).send();
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  router.post(
    "/:id/add-seats",
    requireAuth(jwtSecret),
    requireAdmin,
    async (request, response, next) => {
      try {
        const { seats, ticketTypeId } = z
          .object({
            seats: z.coerce.number().int().min(1).max(1_000_000),
            ticketTypeId: z.string().min(1).optional(),
          })
          .parse(request.body);
        const event = await requireOwnedEvent(
          prisma,
          request.params.id,
          (request as AuthenticatedRequest).auth!,
        );
        const updated = await prisma.$transaction(async (transaction) => {
          const ticketTypes = await transaction.ticketType.findMany({
            where: { eventId: event.id },
            orderBy: { sortOrder: "asc" },
          });
          if (ticketTypes.length > 0) {
            const target = ticketTypeId
              ? ticketTypes.find((item) => item.id === ticketTypeId)
              : ticketTypes[0];
            if (!target) {
              throw new AppError(
                404,
                "TICKET_TYPE_NOT_FOUND",
                "Ticket type not found for this event",
              );
            }
            await transaction.ticketType.update({
              where: { id: target.id },
              data: {
                capacity: { increment: seats },
                seatsAvailable: { increment: seats },
              },
            });
          }
          return transaction.event.update({
            where: { id: event.id },
            data: { seatsAvailable: { increment: seats } },
            include: { ticketTypes: { orderBy: { sortOrder: "asc" } } },
          });
        });
        response.json({ data: updated });
      } catch (error) {
        next(asRequestError(error));
      }
    },
  );

  return router;
}

async function requireOwnedEvent(
  prisma: PrismaClient,
  eventId: string,
  auth: { sub: string; role: "CUSTOMER" | "ADMIN" },
) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  if (auth.role !== "ADMIN" && event.ownerId !== auth.sub) {
    throw new AppError(403, "FORBIDDEN", "You do not manage this event");
  }
  return event;
}

function asRequestError(error: unknown): unknown {
  if (error instanceof z.ZodError)
    return new AppError(400, "VALIDATION_ERROR", "Request data is invalid");
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = error.meta?.target;
    const targetFields = Array.isArray(target)
      ? target.map(String)
      : typeof target === "string"
        ? [target]
        : [];
    if (
      targetFields.some((field) =>
        field.toLowerCase().includes("tickettype"),
      ) ||
      (targetFields.includes("eventId") && targetFields.includes("name"))
    ) {
      return new AppError(
        409,
        "TICKET_TYPE_NAME_IN_USE",
        "Ticket type names must be unique within an event",
      );
    }
    return new AppError(
      409,
      "EVENT_CODE_IN_USE",
      "An event already uses this event code",
    );
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2003"
  ) {
    return new AppError(
      409,
      "EVENT_HAS_BOOKINGS",
      "Events with existing bookings cannot be deleted; cancel them instead",
    );
  }
  return error;
}

function buildOrderBy(
  sort: z.infer<typeof searchSchema>["sort"],
): Prisma.EventOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ ticketPriceInr: "asc" }, { startsAt: "asc" }];
    case "price_desc":
      return [{ ticketPriceInr: "desc" }, { startsAt: "asc" }];
    case "popular":
      return [{ bookings: { _count: "desc" } }, { startsAt: "asc" }];
    case "soonest":
    default:
      return [{ startsAt: "asc" }];
  }
}

function buildSearchWhere(
  input: z.infer<typeof searchSchema>,
): Prisma.EventWhereInput {
  const startsAt: Prisma.DateTimeFilter = { gte: input.from ?? new Date() };
  if (input.to) startsAt.lte = input.to;
  const ticketPriceInr: Prisma.DecimalFilter = {};
  if (input.minPriceInr !== undefined) ticketPriceInr.gte = input.minPriceInr;
  if (input.maxPriceInr !== undefined) ticketPriceInr.lte = input.maxPriceInr;
  return {
    status: EventStatus.PUBLISHED,
    startsAt,
    ...(Object.keys(ticketPriceInr).length ? { ticketPriceInr } : {}),
    ...(input.category
      ? { category: { equals: input.category, mode: "insensitive" } }
      : {}),
    ...(input.venue
      ? { venue: { contains: input.venue, mode: "insensitive" } }
      : {}),
    ...(input.city
      ? { city: { contains: input.city, mode: "insensitive" } }
      : {}),
    ...(input.q
      ? {
          OR: [
            { name: { contains: input.q, mode: "insensitive" } },
            { venue: { contains: input.q, mode: "insensitive" } },
            { city: { contains: input.q, mode: "insensitive" } },
            { category: { contains: input.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

function toCreateData(
  input: z.infer<typeof eventSchema>,
  ownerId: string,
): Prisma.EventUncheckedCreateInput {
  return {
    eventCode: input.eventCode,
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.imageUrl ? { imageUrl: input.imageUrl } : {}),
    venue: input.venue,
    city: input.city,
    category: input.category,
    startsAt: input.startsAt,
    ticketPriceInr: new Prisma.Decimal(input.ticketPriceInr),
    seatsAvailable: input.seatsAvailable,
    status: input.status ?? EventStatus.PUBLISHED,
    ownerId,
  };
}

function toUpdateData(
  input: Omit<z.infer<typeof eventUpdateSchema>, "ticketTypes">,
): Prisma.EventUpdateInput {
  return {
    ...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
    ...(input.venue !== undefined ? { venue: input.venue } : {}),
    ...(input.city !== undefined ? { city: input.city } : {}),
    ...(input.category !== undefined ? { category: input.category } : {}),
    ...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
    ...(input.ticketPriceInr !== undefined
      ? { ticketPriceInr: new Prisma.Decimal(input.ticketPriceInr) }
      : {}),
    ...(input.seatsAvailable !== undefined
      ? { seatsAvailable: input.seatsAvailable }
      : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
  };
}
