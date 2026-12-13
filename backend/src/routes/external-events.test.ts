import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("external event country discovery", () => {
  it("reports India as unsupported instead of implying provider coverage", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await request(
      createApp({ ticketmasterApiKey: "server-only-key" }),
    ).get("/api/external-events?countryCode=IN");

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("UNSUPPORTED_COUNTRY");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes country and event filters to Ticketmaster and returns external listings", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          _embedded: {
            events: [
              {
                id: "tm-1",
                name: "Jazz in Toronto",
                url: "https://tickets.example/jazz",
                dates: { start: { dateTime: "2027-02-01T19:00:00Z" } },
                classifications: [{ segment: { name: "Music" } }],
                _embedded: {
                  venues: [{ name: "Harbour Hall", city: { name: "Toronto" } }],
                },
              },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await request(
      createApp({ ticketmasterApiKey: "server-only-key" }),
    ).get(
      "/api/external-events?countryCode=CA&q=jazz&city=Toronto&category=Music",
    );

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({
      provider: "Ticketmaster",
      booking: "external",
      countryCode: "CA",
    });
    expect(response.body.data[0]).toMatchObject({
      id: "tm-1",
      name: "Jazz in Toronto",
      city: "Toronto",
      ticketUrl: "https://tickets.example/jazz",
      provider: "Ticketmaster",
    });
    const requestedUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(requestedUrl.searchParams.get("countryCode")).toBe("CA");
    expect(requestedUrl.searchParams.get("keyword")).toBe("jazz");
    expect(requestedUrl.searchParams.get("city")).toBe("Toronto");
    expect(requestedUrl.searchParams.get("classificationName")).toBe("Music");
    expect(requestedUrl.searchParams.get("apikey")).toBe("server-only-key");
  });
});
