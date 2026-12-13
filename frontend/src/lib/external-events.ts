import { ApiError, api } from "./api";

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

type ExternalEventFeed = {
  data: ExternalEvent[];
  meta: { provider: string; booking: "external"; countryCode: string };
};
export type ExternalEventResult =
  | { kind: "available"; events: ExternalEvent[] }
  | { kind: "unsupported" }
  | { kind: "unavailable" }
  | { kind: "error" };

export async function fetchExternalEvents(params: {
  countryCode: string;
  q?: string;
  city?: string;
  category?: string;
}): Promise<ExternalEventResult> {
  const query = new URLSearchParams({
    countryCode: params.countryCode,
    limit: "8",
  });
  if (params.q?.trim()) query.set("q", params.q.trim());
  if (params.city?.trim()) query.set("city", params.city.trim());
  if (params.category?.trim()) query.set("category", params.category.trim());

  try {
    const response = await api<ExternalEventFeed>(
      `/api/external-events?${query.toString()}`,
    );
    return { kind: "available", events: response.data };
  } catch (error) {
    if (error instanceof ApiError && error.status === 422)
      return { kind: "unsupported" };
    if (error instanceof ApiError && error.status === 503)
      return { kind: "unavailable" };
    return { kind: "error" };
  }
}
