import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../lib/api';
import { EventImage } from '../../components/EventImage';
import { useAuth } from '../../lib/auth-context';
import { type EventSummary, fetchEventById } from '../../lib/events';
import { formatEventDate, formatInr } from '../../lib/format';
import { Unavailable } from '../bookings/BookingsPage';

export function EventDetailsPage() {
  const { eventId = '' } = useParams();
  const navigate = useNavigate();
  const { isSaved, toggleSaved } = useAuth();
  const [loaded, setLoaded] = useState<{ id: string; event?: EventSummary; error?: string } | null>(null);
  const [shareNote, setShareNote] = useState<string>();
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    void fetchEventById(eventId)
      .then((data) => {
        if (!cancelled) setLoaded({ id: eventId, event: data });
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoaded({ id: eventId, error: reason instanceof ApiError ? reason.message : 'Unable to load event details' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const current = loaded?.id === eventId ? loaded : null;
  const event = current?.event;
  const error = current?.error;

  async function handleShare() {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareNote('Link copied to clipboard');
      } else {
        setShareNote(shareUrl);
      }
    } catch {
      setShareNote('Copy the address bar URL to share');
    }
    window.setTimeout(() => setShareNote(undefined), 3000);
  }

  if (error) {
    return (
      <section className="shell page-space">
        <Unavailable title="Event unavailable" detail={error} />
        <Link className="button-secondary mt-6" to="/events">
          Back to events
        </Link>
      </section>
    );
  }

  if (!event) {
    return (
      <section className="shell page-space">
        <div className="skeleton h-72" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="skeleton h-48" />
          <div className="skeleton h-48" />
        </div>
      </section>
    );
  }

  const saved = isSaved(event.id);
  const soldOut = event.seatsAvailable <= 0;
  const eventEnded = Date.parse(event.startsAt) <= nowMs;
  const bookingDisabled = soldOut || eventEnded;

  return (
    <section className="shell py-8 sm:py-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => navigate(-1)} className="button-secondary px-4 py-2 text-xs">
          ← Back
        </button>
        <div className="flex items-center gap-2">
          {shareNote && <span className="text-xs font-semibold text-navy">{shareNote}</span>}
          <button
            type="button"
            onClick={() => toggleSaved(event.id)}
            aria-label={saved ? 'Remove from saved events' : 'Save event'}
            aria-pressed={saved}
            className={`button-secondary px-3 py-2 text-xs ${saved ? 'border-accent text-navy' : ''}`}
          >
            {saved ? 'Saved ♥' : 'Save ♡'}
          </button>
          <button type="button" onClick={handleShare} className="button-secondary px-3 py-2 text-xs">
            Share
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-ink">
        <EventImage src={event.imageUrl} alt={event.name} category={event.category} className="h-64 sm:h-96" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-navy">{event.category}</span>
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">{event.city}</span>
            {event.eventCode && (
              <span className="rounded-full border border-ink/10 px-3 py-1 font-mono text-xs text-slate-500">
                {event.eventCode}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-.04em] text-ink sm:text-5xl">
            {event.name}
          </h1>

          <div className="mt-6 grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Date & Time</p>
              <p className="mt-1 text-sm font-semibold text-ink">{formatEventDate(event.startsAt)}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Venue</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {event.venue}, {event.city}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">About the Event</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-600">
              {event.description?.trim()
                ? event.description
                : 'Organizer details for this live event are listed above. Select Book Tickets to reserve your seats.'}
            </p>
          </div>
        </div>

        <aside className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">From</p>
          <p className="mt-1 font-display text-4xl font-extrabold text-ink">{formatInr(event.ticketPriceInr)}</p>
          <p className="mt-2 text-sm text-slate-600">Per ticket · Taxes & fees settled at checkout</p>

          <Link
            to={`/events/${event.id}/book`}
            aria-disabled={bookingDisabled}
            className={`mt-6 w-full ${bookingDisabled ? 'button-secondary pointer-events-none opacity-50' : 'button-primary'}`}
          >
            {eventEnded ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Tickets'}
          </Link>

          <p className="mt-4 text-center text-sm font-semibold text-slate-600">
            {eventEnded ? 'Booking closed after event start' : soldOut ? 'No seats remaining' : `${event.seatsAvailable} Tickets Available`}
          </p>
        </aside>
      </div>
    </section>
  );
}
