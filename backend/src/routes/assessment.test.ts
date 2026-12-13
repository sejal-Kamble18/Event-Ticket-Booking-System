import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import { createInMemoryPrismaClient } from "../db/prisma.js";

const jwtSecret = "a-test-secret-that-is-longer-than-thirty-two-characters";

async function registerUser(
  app: ReturnType<typeof createApp>,
  email: string,
  displayName: string,
  extra: Record<string, unknown> = {},
) {
  return request(app).post("/api/auth/register").send({
    email,
    displayName,
    password: "StrongPassword-2026!",
    ...extra,
  });
}

async function loginAdmin(app: ReturnType<typeof createApp>): Promise<string> {
  const response = await request(app).post("/api/auth/login").send({
    email: "admin@example.test",
    password: "ChangeMe-Local-Only-2026",
  });
  expect(response.status).toBe(200);
  return response.body.data.token as string;
}

describe("Assessment end-to-end API requirements", () => {
  it("handles registration, duplicate email, invalid credentials, and ignores role elevation", async () => {
    const prisma = createInMemoryPrismaClient();
    const app = createApp({ prisma, jwtSecret });

    const created = await registerUser(app, "alice@example.test", "Alice", {
      role: "ADMIN",
    });
    expect(created.status).toBe(201);
    expect(created.body.data.user.role).toBe("CUSTOMER");
    expect(created.body.data.user.passwordHash).toBeUndefined();

    const duplicate = await registerUser(app, "alice@example.test", "Alice");
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("EMAIL_IN_USE");

    const badPass = await request(app).post("/api/auth/login").send({
      email: "alice@example.test",
      password: "WrongPassword-2026!",
    });
    expect(badPass.status).toBe(401);

    const validLogin = await request(app).post("/api/auth/login").send({
      email: "alice@example.test",
      password: "StrongPassword-2026!",
    });
    expect(validLogin.status).toBe(200);
    expect(typeof validLogin.body.data.token).toBe("string");
  });

  it("enforces admin-only event CRUD, unique event codes, add-seats, and search filters", async () => {
    const prisma = createInMemoryPrismaClient();
    const app = createApp({ prisma, jwtSecret });
    const adminToken = await loginAdmin(app);
    const customerRes = await registerUser(app, "bob@example.test", "Bob");
    const customerToken = customerRes.body.data.token as string;

    const deniedCreate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        eventCode: "CUST-01",
        name: "Unauthorized Event",
        venue: "Hall A",
        city: "Mumbai",
        category: "music",
        startsAt: "2027-10-10T18:00:00.000Z",
        ticketPriceInr: 500,
        seatsAvailable: 10,
      });
    expect(deniedCreate.status).toBe(403);

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "ROCK-2027",
        name: "Rock Night Live",
        venue: "Phoenix Arena",
        city: "Hyderabad",
        category: "concert",
        startsAt: "2027-09-15T18:00:00.000Z",
        ticketPriceInr: 1200,
        seatsAvailable: 50,
      });
    expect(created.status).toBe(201);
    const eventId = created.body.data.id as string;

    const duplicateCode = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "ROCK-2027",
        name: "Another Rock Night",
        venue: "Other Venue",
        city: "Pune",
        category: "concert",
        startsAt: "2027-09-16T18:00:00.000Z",
        ticketPriceInr: 1000,
        seatsAvailable: 20,
      });
    expect(duplicateCode.status).toBe(409);
    expect(duplicateCode.body.error.code).toBe("EVENT_CODE_IN_USE");

    const codeCollisionUpdate = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: "SEED-CONCERT-01" });
    expect(codeCollisionUpdate.status).toBe(409);
    expect(codeCollisionUpdate.body.error.code).toBe("EVENT_CODE_IN_USE");

    const addedSeats = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 25 });
    expect(addedSeats.status).toBe(200);
    expect(addedSeats.body.data.seatsAvailable).toBe(75);

    const searchVenue = await request(app).get(
      "/api/events/search?venue=Phoenix&minPriceInr=1000&maxPriceInr=1500",
    );
    expect(searchVenue.status).toBe(200);
    expect(searchVenue.body.data).toHaveLength(1);
    expect(searchVenue.body.data[0].eventCode).toBe("ROCK-2027");

    const upcomingList = await request(app).get("/api/events");
    expect(upcomingList.status).toBe(200);
    const codes = (upcomingList.body.data as Array<{ eventCode: string }>).map(
      (e) => e.eventCode,
    );
    expect(codes).not.toContain("SEED-THEATRE-01");
    expect(codes).toContain("ROCK-2027");

    const deleted = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleted.status).toBe(204);
  });

  it("enforces booking validation, concurrency protection, ownership, and single cancellation seat restoration", async () => {
    const prisma = createInMemoryPrismaClient();
    const app = createApp({ prisma, jwtSecret });
    const adminToken = await loginAdmin(app);

    const aliceRes = await registerUser(app, "alice2@example.test", "Alice");
    const aliceToken = aliceRes.body.data.token as string;
    const bobRes = await registerUser(app, "bob2@example.test", "Bob");
    const bobToken = bobRes.body.data.token as string;

    const eventRes = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "LIMIT-5",
        name: "Intimate Jazz Session",
        venue: "Blue Note Hall",
        city: "Bengaluru",
        category: "concert",
        startsAt: "2027-11-01T18:00:00.000Z",
        ticketPriceInr: 1500,
        seatsAvailable: 5,
      });
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.body.data.id as string;

    // Invalid ticket quantities must fail and preserve seatsAvailable = 5
    for (const invalidTickets of [0, -2, 1.5, 6]) {
      const bad = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${aliceToken}`)
        .send({ tickets: invalidTickets });
      expect(bad.status).toBeGreaterThanOrEqual(400);
    }

    // Past event cannot be booked
    const pastBooking = await request(app)
      .post("/api/events/seed-evt-theatre-1/book")
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({ tickets: 1 });
    expect(pastBooking.status).toBe(409);

    // Concurrent booking race test: 5 parallel requests of 2 tickets each on 5 seats
    const concurrentResults = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/events/${eventId}/book`)
          .set("Authorization", `Bearer ${aliceToken}`)
          .send({ tickets: 2 }),
      ),
    );
    const successes = concurrentResults.filter((r) => r.status === 201);
    const conflicts = concurrentResults.filter((r) => r.status === 409);
    expect(successes).toHaveLength(2);
    expect(conflicts).toHaveLength(3);

    const afterRace = await request(app).get(`/api/events/${eventId}`);
    expect(afterRace.body.data.seatsAvailable).toBe(1);

    const firstBookingId = successes[0]!.body.data.id as string;
    expect(successes[0]!.body.data.totalPriceInr).toBe("3000");

    // Another user cannot cancel Alice's booking
    const strangerCancel = await request(app)
      .post(`/api/bookings/${firstBookingId}/cancel`)
      .set("Authorization", `Bearer ${bobToken}`);
    expect(strangerCancel.status).toBe(403);

    // Alice cancels once -> seats restored from 1 to 3
    const cancelled = await request(app)
      .post(`/api/bookings/${firstBookingId}/cancel`)
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe("CANCELLED");

    const afterCancel = await request(app).get(`/api/events/${eventId}`);
    expect(afterCancel.body.data.seatsAvailable).toBe(3);

    // Second cancellation rejected without double-restoring seats
    const doubleCancel = await request(app)
      .post(`/api/bookings/${firstBookingId}/cancel`)
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(doubleCancel.status).toBe(409);

    const afterDoubleCancel = await request(app).get(`/api/events/${eventId}`);
    expect(afterDoubleCancel.body.data.seatsAvailable).toBe(3);

    // Event with bookings cannot be deleted
    const deleteWithBooking = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleteWithBooking.status).toBe(409);
  });
});
