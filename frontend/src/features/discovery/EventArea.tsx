import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../../components/brand/Logo';
import { EventCard } from '../../components/EventCard';
import { type EventFetchResult, type EventSearchParams, fetchEvents } from '../../lib/events';

export function EventArea({
  params,
  onMetaChange,
}: {
  params?: EventSearchParams;
  onMetaChange?: (total: number) => void;
}) {
  const q = params?.q;
  const category = params?.category;
  const city = params?.city;
  const from = params?.from;
  const to = params?.to;
  const minPriceInr = params?.minPriceInr;
  const maxPriceInr = params?.maxPriceInr;
  const sort = params?.sort;
  const page = params?.page;
  const limit = params?.limit;

  const queryKey = JSON.stringify({ q, category, city, from, to, minPriceInr, maxPriceInr, sort, page, limit });
  const [state, setState] = useState<{ key: string; result: EventFetchResult } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const hasCustomParams =
      q !== undefined ||
      category !== undefined ||
      city !== undefined ||
      from !== undefined ||
      to !== undefined ||
      minPriceInr !== undefined ||
      maxPriceInr !== undefined ||
      sort !== undefined ||
      page !== undefined ||
      limit !== undefined;

    const promise = hasCustomParams
      ? fetchEvents({ q, category, city, from, to, minPriceInr, maxPriceInr, sort, page, limit })
      : fetchEvents();

    void promise.then((next) => {
      if (cancelled) return;
      setState({ key: queryKey, result: next });
      if (next.kind === 'available' && onMetaChange) {
        onMetaChange(next.meta?.total ?? next.events.length);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [queryKey, q, category, city, from, to, minPriceInr, maxPriceInr, sort, page, limit, onMetaChange]);

  const result = state?.key === queryKey ? state.result : null;

  if (result === null) {
    return (
      <section aria-label="Loading event discovery" role="status">
        <div className="mb-4 flex justify-center">
          <div className="animate-pulse">
            <Logo variant="icon" theme="light" size="sm" />
          </div>
        </div>
        <div className="event-grid">
          <div className="skeleton h-72" />
          <div className="skeleton h-72" />
          <div className="skeleton h-72" />
        </div>
      </section>
    );
  }
  if (result.kind === 'unavailable') return <ServiceUnavailable />;
  if (result.events.length === 0) {
    return (
      <section className="unavailable">
        <p className="eyebrow">Live discovery</p>
        <h2>No matching upcoming events found.</h2>
        <p>Try adjusting your search or filters, or check back when organizers publish new events.</p>
      </section>
    );
  }
  return (
    <div className="event-grid">
      {result.events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export function ServiceUnavailable() {
  return (
    <section className="unavailable" aria-live="polite">
      <p className="eyebrow">Live discovery</p>
      <h2>Events will appear here when the catalogue API is connected.</h2>
      <p>
        This interface never substitutes sample listings for live inventory. Start the API with its PostgreSQL-backed
        event contract to browse real events.
      </p>
      <Link to="/help" className="text-link">
        View integration status →
      </Link>
    </section>
  );
}
