import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { issueToken } from "../auth/tokens.js";
import { createApp } from "../app.js";

const jwtSecret = "a-test-secret-long-enough-for-event-type-route-tests";

function makePrisma(confirmedBookings: number) {
  const event = {
    id: "evt-1",
    eventCode: "GATHERING-1",
    ownerId: "owner-1",
    name: "Community Gathering",
    venue: "Town Hall",
    city: "Toronto",
    category: "Community",
    startsAt: new Date("2027-10-10T18:00:00Z"),
    ticketPriceInr: "100.00",
    seatsAvailable: 100,
    status: "PUBLISHED",
  };
  const transaction = {
    booking: { count: vi.fn().mockResolvedValue(confirmedBookings) },
    event: {
      update: vi.fn().mockResolvedValue(event),
      findUniqueOrThrow: vi
        .fn()
        .mockResolvedValue({ ...event, ticketTypes: [] }),
    },
    ticketType: {
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
      createMany: vi.fn().mockResolvedValue({ count: 2 }),
    },
  };
  const prisma = {
    event: { findUnique: vi.fn().mockResolvedValue(event) },
    $transaction: vi.fn(
      async (operation: (value: typeof transaction) => Promise<unknown>) =>
        operation(transaction),
    ),
  } as unknown as PrismaClient;
  return { prisma, transaction };
}

describe("organizer ticket type editing", () => {
  it("updates ticket types and derives event capacity and base price atomically", async () => {
    const { prisma, transaction } = makePrisma(0);
    const response = await request(createApp({ prisma, jwtSecret }))
      .put("/api/events/evt-1")
      .set(
        "Authorization",
        `Bearer ${issueToken({ sub: "owner-1", role: "ADMIN" }, jwtSecret)}`,
      )
      .send({
        ticketTypes: [
          { name: "Early access", priceInr: 500, capacity: 20 },
          { name: "General", priceInr: 800, capacity: 60 },
        ],
      });

    expect(response.status).toBe(200);
    expect(transaction.event.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ticketPriceInr: expect.anything(),
          seatsAvailable: 80,
        }),
      }),
    );
    expect(transaction.ticketType.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({
            name: "Early access",
            capacity: 20,
            seatsAvailable: 20,
            sortOrder: 0,
          }),
          expect.objectContaining({
            name: "General",
            capacity: 60,
            seatsAvailable: 60,
            sortOrder: 1,
          }),
        ]),
      }),
    );
  });

  it("keeps ticket types locked after a confirmed booking exists", async () => {
    const { prisma, transaction } = makePrisma(1);
    const response = await request(createApp({ prisma, jwtSecret }))
      .put("/api/events/evt-1")
      .set(
        "Authorization",
        `Bearer ${issueToken({ sub: "owner-1", role: "ADMIN" }, jwtSecret)}`,
      )
      .send({
        ticketTypes: [{ name: "General", priceInr: 800, capacity: 60 }],
      });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("TICKET_TYPES_LOCKED");
    expect(transaction.event.update).not.toHaveBeenCalled();
    expect(transaction.ticketType.deleteMany).not.toHaveBeenCalled();
  });

  it("rejects non-admin users updating events", async () => {
    const { prisma } = makePrisma(0);
    const response = await request(createApp({ prisma, jwtSecret }))
      .put("/api/events/evt-1")
      .set(
        "Authorization",
        `Bearer ${issueToken({ sub: "owner-1", role: "CUSTOMER" }, jwtSecret)}`,
      )
      .send({ name: "Updated" });

    expect(response.status).toBe(403);
  });
});
