import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";
import { brand } from "./config/brand";

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("App", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the requested landing sections and safe organizer CTA return targets", () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ data: [], meta: { page: 1, limit: 6, total: 0 } }),
        ),
    );
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getAllByRole("link", { name: `${brand.name} home` }),
    ).toHaveLength(2);
    expect(
      screen.getByRole("heading", { name: /event booking made simple/i }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: /^event page$/i }),
    ).toBeVisible();
    expect(screen.getByText(/booking ends/i)).toBeVisible();
    expect(
      screen.getByRole("heading", { name: /how it works/i }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: /trusted by industries like yours/i }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: /organise on the go using our app/i,
      }),
    ).toBeVisible();
    expect(
      screen.queryByText(/event companion is on its way/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /create event/i })[0],
    ).toHaveAttribute("href", "/login?redirect=%2Forganizer%2Fevents%2Fnew");
    expect(
      screen.getByRole("button", { name: /book a demo.*coming soon/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole("link", { name: /explore charity events/i }),
    ).toHaveAttribute("href", "/events?category=Charity");
    expect(screen.getByText("Android", { selector: "span" })).toBeVisible();
    expect(screen.getAllByText("Coming Soon")).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: /google play|app store/i }),
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /explore all industries/i }),
    );
    expect(
      screen.getByRole("link", { name: /explore technology events/i }),
    ).toHaveAttribute("href", "/events?category=Technology");
  });

  it("renders direct navigation links without a mobile menu toggle", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("button", { name: "Menu" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Features" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Enterprise" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Explore Events" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Pricing" })).toBeVisible();
    expect(screen.getByText(/greetings! sign in/i)).toBeVisible();
  });

  it("updates external discovery with the selected country and displays grounded guide answers", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({ data: [], meta: { page: 1, limit: 6, total: 0 } }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Country"), {
      target: { value: "US" },
    });
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/api/external-events?countryCode=US"),
        expect.any(Object),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Buddy" }));
    expect(screen.getByRole("heading", { name: "Buddy" })).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", { name: /how do i create an event/i }),
    );
    expect(
      await screen.findByText(/register or sign in, open create event/i),
    ).toBeVisible();
    const createLinks = screen.getAllByRole("link", {
      name: /create an event/i,
    });
    expect(
      createLinks.some(
        (link) => link.getAttribute("href") === "/organizer/events/new",
      ),
    ).toBe(true);
  });

  it("renders the real sign-in form instead of a placeholder route", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: /sign in to continue/i }),
    ).toBeVisible();
    expect(screen.getByLabelText(/email address/i)).toBeVisible();
    expect(
      screen.getAllByRole("link", { name: `${brand.name} home` }),
    ).toHaveLength(3);
    expect(screen.getByText(/password reset is not available/i)).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /forgot password/i }),
    ).not.toBeInTheDocument();
  });

  it("renders search filters and real event cards on /events", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        data: [
          {
            id: "evt-1",
            name: "Coldplay Tribute Night",
            startsAt: "2027-05-24T13:30:00Z",
            venue: "Jawaharlal Nehru Stadium",
            city: "New Delhi",
            category: "Music",
            ticketPriceInr: "1499.00",
            seatsAvailable: 120,
          },
        ],
        meta: { page: 1, limit: 12, total: 1 },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/events"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Coldplay Tribute Night")).toBeVisible();
    expect(screen.getByText(/Search Results \(1 event\)/i)).toBeVisible();
    expect(screen.getByRole("group", { name: /category/i })).toBeVisible();

    fireEvent.click(screen.getByLabelText("Music"));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("category=Music"),
        expect.any(Object),
      );
    });
  });

  it("renders event details and updates ticket quantity total on booking page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          data: {
            id: "evt-1",
            name: "Coldplay Tribute Night",
            description: "Live tribute evening",
            startsAt: "2027-05-24T13:30:00Z",
            venue: "Jawaharlal Nehru Stadium",
            city: "New Delhi",
            category: "Music",
            ticketPriceInr: "1499.00",
            seatsAvailable: 5,
          },
        }),
      ),
    );

    render(
      <MemoryRouter initialEntries={["/events/evt-1/book"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { name: "Coldplay Tribute Night" }),
    ).toBeVisible();
    expect(screen.getAllByText("₹1,499")).toHaveLength(2);

    fireEvent.click(
      screen.getByRole("button", { name: /increase ticket quantity/i }),
    );
    expect(screen.getByText("₹2,998")).toBeVisible();
  });

  it("renders customer bookings tabs and organizer dashboard from live APIs", async () => {
    sessionStorage.setItem("event-booking-system.token", "test-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (url.endsWith("/api/auth/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "u1",
                email: "sejal@example.com",
                displayName: "Sejal Kamble",
                role: "CUSTOMER",
              },
            }),
          );
        }
        if (url.endsWith("/api/bookings/me")) {
          return Promise.resolve(
            jsonResponse({
              data: [
                {
                  id: "bk-1",
                  userId: "u1",
                  eventId: "evt-1",
                  tickets: 2,
                  ticketPriceInr: "1499.00",
                  totalPriceInr: "2998.00",
                  status: "CONFIRMED",
                  createdAt: "2027-01-01T10:00:00Z",
                  event: {
                    id: "evt-1",
                    name: "Coldplay Tribute Night",
                    startsAt: "2027-05-24T13:30:00Z",
                    venue: "Jawaharlal Nehru Stadium",
                    city: "New Delhi",
                    category: "Music",
                    seatsAvailable: 100,
                  },
                },
              ],
            }),
          );
        }
        return Promise.resolve(jsonResponse({ data: [] }));
      }),
    );

    render(
      <MemoryRouter initialEntries={["/account/bookings"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("tab", { name: /Upcoming \(1\)/i }),
    ).toBeVisible();
    expect(screen.getByText("Coldplay Tribute Night")).toBeVisible();
  });

  it("renders admin overview KPIs for administrator users", async () => {
    sessionStorage.setItem("event-booking-system.token", "admin-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (url.endsWith("/api/auth/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "admin-1",
                email: "admin@example.com",
                displayName: "Admin User",
                role: "ADMIN",
              },
            }),
          );
        }
        if (url.endsWith("/api/admin/overview")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                totalUsers: 42,
                totalEvents: 7,
                totalBookings: 18,
                totalRevenueInr: "27000.00",
                pendingRefunds: 1,
                monthlyRevenue: [{ label: "May 27", revenueInr: 27000 }],
              },
            }),
          );
        }
        return Promise.resolve(jsonResponse({ data: [] }));
      }),
    );

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { name: "Platform Admin Dashboard" }),
    ).toBeVisible();
    expect(await screen.findByText("42")).toBeVisible();
    expect(screen.getAllByText("₹27,000")).toHaveLength(2);
  });

  it("renders admin event CRUD and add-seats controls on /admin/events", async () => {
    sessionStorage.setItem("event-booking-system.token", "admin-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (url.endsWith("/api/auth/me")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "admin-1",
                email: "admin@example.com",
                displayName: "Admin User",
                role: "ADMIN",
              },
            }),
          );
        }
        if (url.endsWith("/api/admin/events")) {
          return Promise.resolve(
            jsonResponse({
              data: [
                {
                  id: "evt-1",
                  eventCode: "ROCK-27",
                  name: "Rock Night",
                  startsAt: "2027-06-12T14:00:00.000Z",
                  venue: "Sample Arena",
                  city: "Mumbai",
                  category: "Concert",
                  ticketPriceInr: "1499.00",
                  seatsAvailable: 50,
                  status: "PUBLISHED",
                  owner: { id: "admin-1", email: "admin@example.com", displayName: "Admin" },
                },
              ],
            }),
          );
        }
        if (url.endsWith("/api/events/evt-1/add-seats") && init?.method === "POST") {
          return Promise.resolve(
            jsonResponse({
              data: {
                id: "evt-1",
                name: "Rock Night",
                seatsAvailable: 75,
              },
            }),
          );
        }
        return Promise.resolve(jsonResponse({ data: [] }));
      }),
    );

    render(
      <MemoryRouter initialEntries={["/admin/events"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Rock Night")).toBeVisible();
    expect(screen.getByRole("link", { name: /\+ create event/i })).toHaveAttribute("href", "/admin/events/new");
    expect(screen.getByRole("link", { name: /^edit$/i })).toHaveAttribute("href", "/admin/events/evt-1/edit");

    fireEvent.click(screen.getByRole("button", { name: /\+ seats/i }));
    expect(await screen.findByText(/added 25 seats to rock night/i)).toBeVisible();
  });

  it("disables booking on EventDetailsPage when the event has already started", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          data: {
            id: "evt-past",
            name: "Past Gala",
            startsAt: "2025-01-10T10:00:00Z",
            venue: "Old Hall",
            city: "Mumbai",
            category: "Theatre",
            ticketPriceInr: "500.00",
            seatsAvailable: 10,
          },
        }),
      ),
    );

    render(
      <MemoryRouter initialEntries={["/events/evt-past"]}>
        <App />
      </MemoryRouter>,
    );

    const cta = await screen.findByRole("link", { name: /event started/i });
    expect(cta).toHaveAttribute("aria-disabled", "true");
  });

  it("supports Direct UPI App deep link and Pay at Venue checkout without Razorpay keys", async () => {
    const bookingPayload = {
      id: "bk-free-1",
      userId: "cust-1",
      eventId: "evt-1",
      tickets: 2,
      ticketPriceInr: "500.00",
      totalPriceInr: "1000.00",
      status: "CONFIRMED",
      createdAt: "2026-12-01T10:00:00Z",
      event: {
        id: "evt-1",
        name: "Indie Concert",
        startsAt: "2027-06-12T14:00:00.000Z",
        venue: "Main Hall",
        city: "Mumbai",
        category: "Music",
        ticketPriceInr: "500.00",
        seatsAvailable: 20,
      },
      payments: [],
    };

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/api/payments/config")) {
          return Promise.resolve(
            jsonResponse({
              data: {
                razorpayConfigured: false,
                upiConfigured: false,
                availableMethods: ["UPI_DIRECT", "PAY_AT_VENUE"],
              },
            }),
          );
        }
        if (url.includes("/api/bookings/bk-free-1")) {
          return Promise.resolve(jsonResponse({ data: bookingPayload }));
        }
        return Promise.resolve(jsonResponse({ data: [] }));
      }),
    );

    render(
      <MemoryRouter initialEntries={["/checkout/bk-free-1"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByLabelText(/direct upi app/i)).toBeChecked();
    expect(screen.queryByText(/razorpay/i, { selector: "label" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/organizer \/ payee upi id/i), {
      target: { value: "organizer@okicici" },
    });
    const upiLink = screen.getByRole("link", { name: /open upi app/i });
    expect(upiLink).toHaveAttribute("href", expect.stringMatching(/^upi:\/\/pay\?pa=organizer%40okicici/));

    fireEvent.click(
      screen.getByRole("button", { name: /confirm reservation & view ticket pass/i }),
    );

    expect(await screen.findByRole("heading", { name: /booking confirmed!/i })).toBeVisible();
    expect(screen.getByText(/settlement: direct upi transfer/i)).toBeVisible();
  });
});
