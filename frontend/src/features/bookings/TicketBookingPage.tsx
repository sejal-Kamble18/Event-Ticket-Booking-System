import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../../lib/api";
import { EventImage } from "../../components/EventImage";
import { useAuth } from "../../lib/auth-context";
import { createBooking } from "../../lib/bookings";
import {
  type EventSummary,
  type TicketType,
  fetchEventById,
  fetchEventTicketTypes,
} from "../../lib/events";
import { formatEventDate, formatInr } from "../../lib/format";
import { Unavailable } from "./BookingsPage";

export function BookingStepper({ step }: { step: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: "Select Tickets" },
    { num: 2, label: "Details" },
    { num: 3, label: "Payment" },
  ] as const;

  return (
    <ol
      className="mb-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6"
      aria-label="Booking progress"
    >
      {steps.map((item, idx) => {
        const active = item.num === step;
        const done = item.num < step;
        return (
          <li key={item.num} className="flex items-center gap-2.5">
            <span
              className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                active
                  ? "bg-accent text-navy"
                  : done
                    ? "bg-accent/15 text-navy"
                    : "border border-ink/20 text-slate-400"
              }`}
            >
              {done ? "✓" : item.num}
            </span>
            <span
              className={`text-sm font-semibold ${active ? "text-ink" : "text-slate-500"}`}
            >
              {item.label}
            </span>
            {idx < steps.length - 1 && (
              <span
                className="hidden h-px w-8 bg-ink/15 sm:inline-block"
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function TicketBookingPage() {
  const { eventId = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventSummary | null>(null);
  const [error, setError] = useState<string>();
  const [submitError, setSubmitError] = useState<string>();
  const [tickets, setTickets] = useState(1);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState<string>();
  const [step, setStep] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    void fetchEventById(eventId)
      .then((data) => {
        if (!cancelled) {
          setEvent(data);
          setTicketTypes(data.ticketTypes ?? []);
          setSelectedTicketTypeId(data.ticketTypes?.[0]?.id);
          setTickets(1);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled)
          setError(
            reason instanceof ApiError
              ? reason.message
              : "Unable to load event",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  useEffect(() => {
    let cancelled = false;
    void fetchEventTicketTypes(eventId)
      .then((data) => {
        if (!cancelled && data.length > 0) {
          setTicketTypes(data);
          setSelectedTicketTypeId((current) => current ?? data[0].id);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  if (error) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title="Booking unavailable" detail={error} />
      </section>
    );
  }

  if (!event) {
    return (
      <section className="shell page-space narrow">
        <div className="skeleton h-80" />
      </section>
    );
  }

  const selectedTicketType = ticketTypes.find(
    (ticketType) => ticketType.id === selectedTicketTypeId,
  );
  const eventEnded = Date.parse(event.startsAt) <= nowMs;
  const maxTickets = Math.max(
    0,
    selectedTicketType?.seatsAvailable ?? event.seatsAvailable,
  );
  const unitPrice = Number(
    selectedTicketType?.priceInr ?? event.ticketPriceInr ?? 0,
  );
  const totalAmount = unitPrice * tickets;

  async function handleConfirmBooking() {
    if (!event) return;
    setSubmitError(undefined);
    setBusy(true);
    try {
      const booking = await createBooking(
        event.id,
        tickets,
        selectedTicketType?.id,
      );
      navigate(`/checkout/${booking.id}`);
    } catch (reason) {
      setSubmitError(
        reason instanceof ApiError
          ? reason.message
          : "Could not reserve tickets",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="shell py-10 sm:py-14">
      <div className="mx-auto max-w-3xl rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
        <BookingStepper step={step} />

        <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-paper p-4 sm:flex-row sm:items-center">
          <div className="h-24 w-full overflow-hidden rounded-xl sm:w-36 shrink-0">
            <EventImage
              src={event.imageUrl}
              alt={event.name}
              category={event.category}
            />
          </div>
          <div>
            <p className="eyebrow mb-1">{event.category}</p>
            <h1 className="font-display text-xl font-bold text-ink sm:text-2xl">
              {event.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {formatEventDate(event.startsAt)}
            </p>
            <p className="text-sm text-slate-500">
              {event.venue}, {event.city}
            </p>
          </div>
        </div>

        {step === 1 ? (
          <div className="mt-8">
            <h2 className="font-display text-xl font-bold text-ink">
              Select Tickets
            </h2>
            <div
              className="mt-4 grid gap-3"
              role={ticketTypes.length > 1 ? "radiogroup" : undefined}
              aria-label="Ticket type"
            >
              {(ticketTypes.length > 0
                ? ticketTypes
                : [
                    {
                      id: "general",
                      name: "General Admission",
                      priceInr: event.ticketPriceInr ?? "0",
                      seatsAvailable: event.seatsAvailable,
                      description: undefined,
                    },
                  ]
              ).map((ticketType) => {
                const selected = selectedTicketType
                  ? selectedTicketType.id === ticketType.id
                  : true;
                return (
                  <label
                    key={ticketType.id}
                    className={`flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 transition ${selected ? "border-accent bg-accent/5" : "border-ink/10 bg-white hover:border-ink/25"}`}
                  >
                    <div>
                      <p className="font-display text-lg font-bold text-ink">
                        {ticketType.name}
                      </p>
                      {ticketType.description && (
                        <p className="mt-1 max-w-md text-sm text-slate-600">
                          {ticketType.description}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-500">
                        {ticketType.seatsAvailable} seats available
                      </p>
                    </div>
                    <p className="font-display text-xl font-extrabold text-ink">
                      {formatInr(ticketType.priceInr)}
                    </p>
                    {ticketTypes.length > 1 && (
                      <input
                        type="radio"
                        name="ticketType"
                        value={ticketType.id}
                        checked={selected}
                        onChange={() => {
                          setSelectedTicketTypeId(ticketType.id);
                          setTickets(1);
                        }}
                        className="accent-gold"
                      />
                    )}
                  </label>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/10 p-5">
              <div>
                <p className="font-display text-lg font-bold text-ink">
                  Quantity
                </p>
                <p className="text-sm text-slate-500">
                  {maxTickets} tickets currently available
                </p>
              </div>
              <p className="font-display text-xl font-extrabold text-ink">
                {formatInr(unitPrice)} each
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease ticket quantity"
                  disabled={tickets <= 1}
                  onClick={() => setTickets((q) => Math.max(1, q - 1))}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-ink/15 font-bold text-ink transition hover:border-accent disabled:opacity-40"
                >
                  −
                </button>
                <span
                  className="w-10 text-center font-display text-lg font-bold"
                  aria-live="polite"
                >
                  {tickets}
                </span>
                <button
                  type="button"
                  aria-label="Increase ticket quantity"
                  disabled={tickets >= maxTickets}
                  onClick={() => setTickets((q) => Math.min(maxTickets, q + 1))}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-ink/15 font-bold text-ink transition hover:border-accent disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-accent/5 p-4 text-sm text-slate-700">
              Seats are checked atomically against live inventory in PostgreSQL
              when you confirm your booking.
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
              <div>
                <span className="text-sm text-slate-500">Total</span>
                <p className="font-display text-2xl font-extrabold text-ink">
                  {formatInr(totalAmount)}
                </p>
              </div>
              <button
                type="button"
                disabled={eventEnded || maxTickets <= 0}
                onClick={() => setStep(2)}
                className="button-primary disabled:opacity-40"
              >
                {eventEnded
                  ? "Event Started"
                  : maxTickets <= 0
                    ? "Sold Out"
                    : "Proceed to Details →"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8">
            <h2 className="font-display text-xl font-bold text-ink">
              Attendee Details
            </h2>
            {user ? (
              <div className="mt-4 grid gap-4 rounded-2xl border border-ink/10 bg-paper p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Account Holder
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {user.displayName}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-ink">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Tickets Selected
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {tickets} ×{" "}
                    {selectedTicketType?.name ?? "General Admission"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Payable
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-ink">
                    {formatInr(totalAmount)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-accent/35 bg-accent/5 p-6">
                <p className="font-display text-lg font-bold text-ink">
                  Sign in required to reserve tickets
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Bookings are linked to your verified account so you can access
                  and manage your ticket passes anytime.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    className="button-primary"
                    to={`/login?redirect=${encodeURIComponent(`/events/${event.id}/book`)}`}
                  >
                    Sign in to continue
                  </Link>
                  <Link
                    className="button-secondary"
                    to={`/register?redirect=${encodeURIComponent(`/events/${event.id}/book`)}`}
                  >
                    Create account
                  </Link>
                </div>
              </div>
            )}

            {submitError && (
              <p className="form-error mt-4" role="alert">
                {submitError}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="button-secondary"
              >
                ← Back to tickets
              </button>
              {user && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleConfirmBooking}
                  className="button-primary"
                >
                  {busy ? "Reserving seats…" : "Proceed to Checkout →"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
