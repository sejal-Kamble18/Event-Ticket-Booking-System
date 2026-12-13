import { api } from './api';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';

export type EventSummary = {
  id: string;
  eventCode?: string;
  name: string;
  description?: string | null;
  startsAt: string;
  venue: string;
  city: string;
  category: string;
  imageUrl?: string | null;
  ticketPriceInr?: string;
  seatsAvailable: number;
  status?: EventStatus;
  ticketTypes?: TicketType[];
};

export type TicketType = {
  id: string;
  eventId: string;
  name: string;
  description?: string | null;
  priceInr: string;
  capacity: number;
  seatsAvailable: number;
  sortOrder: number;
};

export type EventMeta = {
  page: number;
  limit: number;
  total: number;
};

export type EventSearchParams = {
  q?: string;
  category?: string;
  city?: string;
  from?: string;
  to?: string;
  minPriceInr?: number;
  maxPriceInr?: number;
  sort?: 'soonest' | 'popular' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
};

export type ManagedEventSummary = EventSummary & {
  eventCode: string;
  status: EventStatus;
  confirmedBookingsCount: number;
  ticketsSold: number;
  revenueInr: string;
};

export type EventPayload = {
  eventCode?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  venue: string;
  city: string;
  category: string;
  startsAt: string;
  ticketPriceInr: number;
  seatsAvailable: number;
  status?: EventStatus;
  ticketTypes?: Array<{ name: string; description?: string; priceInr: number; capacity: number }>;
};

type EventFeed = { data: EventSummary[]; meta?: EventMeta };
export type EventFetchResult =
  | { kind: 'available'; events: EventSummary[]; meta?: EventMeta }
  | { kind: 'unavailable' };

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export async function fetchEvents(params: EventSearchParams = {}): Promise<EventFetchResult> {
  try {
    const query = new URLSearchParams();
    query.set('limit', String(params.limit ?? 6));
    if (params.page && params.page > 1) query.set('page', String(params.page));
    if (params.q?.trim()) query.set('q', params.q.trim());
    if (params.category?.trim()) query.set('category', params.category.trim());
    if (params.city?.trim()) query.set('city', params.city.trim());
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    if (params.minPriceInr !== undefined) query.set('minPriceInr', String(params.minPriceInr));
    if (params.maxPriceInr !== undefined) query.set('maxPriceInr', String(params.maxPriceInr));
    if (params.sort && params.sort !== 'soonest') query.set('sort', params.sort);

    const response = await fetch(`${apiBaseUrl}/api/events?${query.toString()}`, {
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404 || response.status === 501) return { kind: 'unavailable' };
    if (!response.ok) throw new Error('Event service unavailable');
    const body: unknown = await response.json();
    if (!isEventFeed(body)) throw new Error('Unexpected event response');
    return { kind: 'available', events: body.data, ...(body.meta ? { meta: body.meta } : {}) };
  } catch {
    return { kind: 'unavailable' };
  }
}

export async function fetchEventById(id: string): Promise<EventSummary> {
  const response = await api<{ data: EventSummary }>(`/api/events/${encodeURIComponent(id)}`);
  return response.data;
}

export async function fetchMyEvents(): Promise<ManagedEventSummary[]> {
  const response = await api<{ data: ManagedEventSummary[] }>('/api/events/mine');
  return response.data;
}

export async function fetchManagedEvent(id: string): Promise<EventSummary> {
  const response = await api<{ data: EventSummary }>(`/api/events/${encodeURIComponent(id)}/manage`);
  return response.data;
}

export async function fetchEventTicketTypes(id: string): Promise<TicketType[]> {
  const response = await api<{ data: TicketType[] }>(`/api/events/${encodeURIComponent(id)}/ticket-types`);
  return response.data;
}

export async function createEvent(payload: EventPayload): Promise<EventSummary> {
  const response = await api<{ data: EventSummary }>('/api/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function updateEvent(id: string, payload: Partial<EventPayload>): Promise<EventSummary> {
  const response = await api<{ data: EventSummary }>(`/api/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await api<void>(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function addEventSeats(id: string, seats: number): Promise<EventSummary> {
  const response = await api<{ data: EventSummary }>(`/api/events/${encodeURIComponent(id)}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });
  return response.data;
}

function isEventFeed(value: unknown): value is EventFeed {
  return typeof value === 'object' && value !== null && Array.isArray((value as EventFeed).data);
}
