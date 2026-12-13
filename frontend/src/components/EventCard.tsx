import { Link } from "react-router-dom";
import { EventImage } from "./EventImage";
import { useAuth } from "../lib/auth-context";
import type { EventSummary } from "../lib/events";
import { formatEventDate, formatInr } from "../lib/format";
import { useEffect, useState } from "react";

export function EventCard({ event }: { event: EventSummary }) {
  const { isSaved, toggleSaved } = useAuth();
  const [nowMs, setNowMs] = useState(0);
  const saved = isSaved(event.id);
  const soldOut = event.seatsAvailable <= 0;
  const eventEnded = nowMs === 0 || Date.parse(event.startsAt) <= nowMs;
  const unavailable = soldOut || eventEnded;

  useEffect(() => {
    const updateTime = () => setNowMs(Date.now());
    const initialTimer = window.setTimeout(updateTime, 0);
    const interval = window.setInterval(updateTime, 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <article className="event-card group flex flex-col justify-between shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-refined">
      <div>
        <div className="relative h-44 overflow-hidden bg-ink">
          <EventImage
            src={event.imageUrl}
            alt={event.name}
            category={event.category}
            className="transition duration-300 group-hover:scale-105"
          />
          <button
            type="button"
            onClick={() => toggleSaved(event.id)}
            aria-label={
              saved
                ? `Remove ${event.name} from saved events`
                : `Save ${event.name}`
            }
            aria-pressed={saved}
            className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition ${
              saved
                ? "border-accent bg-accent text-navy"
                : "border-white/30 bg-ink/45 text-white hover:bg-ink/70"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill={saved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow mb-0">{event.category}</p>
            {event.eventCode && (
              <span className="rounded-full border border-slate-200 px-2 py-1 font-mono text-[10px] font-bold text-slate-500">
                {event.eventCode}
              </span>
            )}
            <span className="text-xs font-medium text-slate-500">
              {soldOut
                ? "Sold out"
                : eventEnded
                  ? "Event ended"
                  : `${event.seatsAvailable} left`}
            </span>
          </div>
          <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink">
            <Link to={`/events/${event.id}`} className="hover:text-navy">
              {event.name}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {formatEventDate(event.startsAt)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {event.venue}, {event.city}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-ink/5 px-5 py-4">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            From
          </span>
          <span className="font-display text-lg font-extrabold text-ink">
            {formatInr(event.ticketPriceInr)}
          </span>
        </div>
        <Link
          className={
            unavailable
              ? "button-secondary pointer-events-none px-4 py-2 text-xs opacity-50"
              : "button-primary px-4 py-2 text-xs"
          }
          to={`/events/${event.id}`}
        >
          {soldOut ? "Sold Out" : eventEnded ? "Event Ended" : "Book Tickets"}
        </Link>
      </div>
    </article>
  );
}
