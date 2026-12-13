import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";

import { createApp } from "../app.js";
import { issueToken } from "../auth/tokens.js";

const secret = "a-test-secret-that-is-longer-than-thirty-two-characters";

function makeMockPrisma(overrides: Record<string, unknown> = {}) {
  return {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
      findMany: vi.fn(),
    },
    event: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    booking: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    ticketType: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn(),
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    payment: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn((queries: Promise<unknown>[]) => Promise.all(queries)),
    ...overrides,
  } as unknown as PrismaClient;
}

describe("Auth profile endpoints", () => {
  it("requires authentication on GET /api/auth/me", async () => {
    const app = createApp({ prisma: makeMockPrisma(), jwtSecret: secret });
    const response = await request(app).get("/api/auth/me");
    expect(response.status).toBe(401);
  });

  it("returns and updates the authenticated user profile and preferences", async () => {
    const userRecord = {
      id: "user-1",
      email: "sejal@example.com",
      displayName: "Sejal Kamble",
      role: "CUSTOMER",
      emailNotifications: true,
      eventRecommendations: true,
      smsNotifications: false,
      createdAt: new Date("2026-01-01T00:00:00Z"),
    };
    const prisma = makeMockPrisma();
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(
      userRecord,
    );
    (prisma.user.update as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...userRecord,
      displayName: "Sejal K.",
      smsNotifications: true,
    });

    const app = createApp({ prisma, jwtSecret: secret });
    const token = issueToken({ sub: "user-1", role: "CUSTOMER" }, secret);

    const me = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe("sejal@example.com");
    expect(me.body.data.emailNotifications).toBe(true);

    const updated = await request(app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ displayName: "Sejal K.", smsNotifications: true });
    expect(updated.status).toBe(200);
    expect(updated.body.data.displayName).toBe("Sejal K.");
    expect(updated.body.data.smsNotifications).toBe(true);
  });
});

describe("Organizer event and booking endpoints", () => {
  it("supports the documented dedicated event-search endpoint", async () => {
    const prisma = makeMockPrisma();
    (prisma.event.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    (prisma.event.count as ReturnType<typeof vi.fn>).mockResolvedValue(0);

    const response = await request(createApp({ prisma, jwtSecret: secret }))
      .get("/api/events/search?q=music&category=Music&city=Delhi&minPriceInr=500&maxPriceInr=2000")
      .expect(200);

    expect(response.body).toEqual({
      data: [],
      meta: { page: 1, limit: 12, total: 0 },
    });
    expect(prisma.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          category: { equals: "Music", mode: "insensitive" },
          city: { contains: "Delhi", mode: "insensitive" },
        }),
      }),
    );
  });

  it("returns owned event summary metrics from GET /api/events/mine", async () => {
    const prisma = makeMockPrisma();
    (prisma.event.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "evt-1",
        eventCode: "COLDPLAY-2026",
        name: "Coldplay Tribute Night",
        venue: "Jawaharlal Nehru Stadium",
        city: "New Delhi",
        category: "Music",
        startsAt: new Date("2026-12-24T13:30:00Z"),
        ticketPriceInr: "1499.00",
        seatsAvailable: 100,
        status: "PUBLISHED",
        ownerId: "org-1",
        imageUrl: null,
        bookings: [
          { tickets: 2, totalPriceInr: "2998.00", status: "CONFIRMED" },
          { tickets: 1, totalPriceInr: "1499.00", status: "CANCELLED" },
        ],
      },
    ]);

    const app = createApp({ prisma, jwtSecret: secret });
    const token = issueToken({ sub: "org-1", role: "CUSTOMER" }, secret);

    const response = await request(app)
      .get("/api/events/mine")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.data[0].confirmedBookingsCount).toBe(1);
    expect(response.body.data[0].ticketsSold).toBe(2);
    expect(response.body.data[0].revenueInr).toBe("2998.00");
  });

  it("enforces ownership on GET /api/events/:id/manage and GET /api/events/:id/bookings", async () => {
    const prisma = makeMockPrisma();
    (prisma.event.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "evt-1",
      ownerId: "org-1",
      status: "DRAFT",
      name: "Draft Event",
    });
    (prisma.booking.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "bk-1",
        tickets: 2,
        totalPriceInr: "2998.00",
        status: "CONFIRMED",
        user: {
          id: "u2",
          displayName: "Rahul Sharma",
          email: "rahul@example.com",
        },
      },
    ]);

    const app = createApp({ prisma, jwtSecret: secret });
    const ownerToken = issueToken({ sub: "org-1", role: "CUSTOMER" }, secret);
    const otherToken = issueToken(
      { sub: "other-user", role: "CUSTOMER" },
      secret,
    );

    const forbidden = await request(app)
      .get("/api/events/evt-1/manage")
      .set("Authorization", `Bearer ${otherToken}`);
    expect(forbidden.status).toBe(403);

    const managed = await request(app)
      .get("/api/events/evt-1/manage")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(managed.status).toBe(200);
    expect(managed.body.data.status).toBe("DRAFT");

    const bookings = await request(app)
      .get("/api/events/evt-1/bookings")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(bookings.status).toBe(200);
    expect(bookings.body.data).toHaveLength(1);
  });
});

describe("Booking detail and organizer booking endpoints", () => {
  it("returns single booking only for owner or admin", async () => {
    const prisma = makeMockPrisma();
    (prisma.booking.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "bk-1",
      userId: "cust-1",
      eventId: "evt-1",
      tickets: 1,
      ticketPriceInr: "1499.00",
      totalPriceInr: "1499.00",
      status: "CONFIRMED",
      event: { id: "evt-1", name: "Coldplay Tribute Night" },
      payments: [],
    });

    const app = createApp({ prisma, jwtSecret: secret });
    const ownerToken = issueToken({ sub: "cust-1", role: "CUSTOMER" }, secret);
    const strangerToken = issueToken(
      { sub: "cust-2", role: "CUSTOMER" },
      secret,
    );

    const denied = await request(app)
      .get("/api/bookings/bk-1")
      .set("Authorization", `Bearer ${strangerToken}`);
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get("/api/bookings/bk-1")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.id).toBe("bk-1");
  });

  it("lists bookings for events owned by the organizer", async () => {
    const prisma = makeMockPrisma();
    (prisma.booking.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "bk-1",
        event: { id: "evt-1", name: "Music Festival" },
        user: { displayName: "Priya Singh", email: "priya@example.com" },
      },
    ]);

    const app = createApp({ prisma, jwtSecret: secret });
    const token = issueToken({ sub: "org-1", role: "CUSTOMER" }, secret);

    const response = await request(app)
      .get("/api/bookings/organizer")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });
});

describe("Admin overview and payments endpoints", () => {
  it("restricts /api/admin/overview to admins and computes real aggregates", async () => {
    const prisma = makeMockPrisma();
    (prisma.user.count as ReturnType<typeof vi.fn>).mockResolvedValue(25);
    (prisma.event.count as ReturnType<typeof vi.fn>).mockResolvedValue(6);
    (prisma.booking.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        totalPriceInr: "1499.00",
        status: "CONFIRMED",
        createdAt: new Date("2026-05-10T10:00:00Z"),
      },
      {
        totalPriceInr: "2998.00",
        status: "CONFIRMED",
        createdAt: new Date("2026-05-12T10:00:00Z"),
      },
      {
        totalPriceInr: "999.00",
        status: "CANCELLED",
        createdAt: new Date("2026-04-12T10:00:00Z"),
      },
    ]);
    (prisma.payment.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      { id: "pay-1", status: "PENDING", amountInr: "1499.00" },
      { id: "pay-2", status: "PAID", amountInr: "2998.00" },
    ]);

    const app = createApp({ prisma, jwtSecret: secret });
    const customerToken = issueToken({ sub: "u1", role: "CUSTOMER" }, secret);
    const adminToken = issueToken({ sub: "admin-1", role: "ADMIN" }, secret);

    const forbidden = await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(forbidden.status).toBe(403);

    const overview = await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(overview.status).toBe(200);
    expect(overview.body.data.totalUsers).toBe(25);
    expect(overview.body.data.totalEvents).toBe(6);
    expect(overview.body.data.totalBookings).toBe(2);
    expect(overview.body.data.totalRevenueInr).toBe("4497.00");
  });
});

describe("Payment order safeguards", () => {
  it("rejects a second pending Razorpay order for the same booking", async () => {
    const prisma = makeMockPrisma();
    (prisma.booking.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "bk-1",
      userId: "customer-1",
      status: "CONFIRMED",
      totalPriceInr: { mul: () => ({ toNumber: () => 149900 }) },
    });
    (prisma.payment.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "payment-1",
    });
    const app = createApp({
      prisma,
      jwtSecret: secret,
      razorpay: { keyId: "rzp_test_key", keySecret: "test-secret" },
    });
    const token = issueToken({ sub: "customer-1", role: "CUSTOMER" }, secret);

    const response = await request(app)
      .post("/api/payments/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({ bookingId: "bk-1" });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("PAYMENT_IN_PROGRESS");
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });

  it("reports available payment methods via GET /api/payments/config without exposing secrets", async () => {
    const prisma = makeMockPrisma();
    const unconfiguredApp = createApp({ prisma, jwtSecret: secret });
    const unconfiguredRes = await request(unconfiguredApp).get("/api/payments/config");
    expect(unconfiguredRes.status).toBe(200);
    expect(unconfiguredRes.body.data).toEqual({
      razorpayConfigured: false,
      upiConfigured: false,
      availableMethods: ["UPI_DIRECT", "PAY_AT_VENUE"],
    });

    const configuredApp = createApp({
      prisma,
      jwtSecret: secret,
      razorpay: { keyId: "rzp_test_key", keySecret: "super-secret" },
      upiPayment: { vpa: "events@upi", payeeName: "Event Booking System" },
    });
    const configuredRes = await request(configuredApp).get("/api/payments/config");
    expect(configuredRes.status).toBe(200);
    expect(configuredRes.body.data).toEqual({
      razorpayConfigured: true,
      upiConfigured: true,
      upiVpa: "events@upi",
      upiPayeeName: "Event Booking System",
      availableMethods: ["RAZORPAY", "UPI_DIRECT", "PAY_AT_VENUE"],
    });
    expect(JSON.stringify(configuredRes.body)).not.toContain("super-secret");
  });
});
