import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { EventImage } from '../../components/EventImage';
import { customerSidebarItems } from '../../components/sidebar-items';
import { StatusBadge } from '../../components/StatusBadge';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import {
  type BookingRecord,
  cancelBooking,
  fetchBookingById,
  fetchMyBookings,
} from '../../lib/bookings';
import { downloadTicketPass, formatEventDate, formatInr } from '../../lib/format';

export function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>();
  const [error, setError] = useState<string>();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [busyId, setBusyId] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    void fetchMyBookings()
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load bookings');
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const grouped = useMemo(() => {
    const list = bookings ?? [];
    return {
      upcoming: list.filter((b) => b.status === 'CONFIRMED' && new Date(b.event.startsAt).getTime() > nowMs),
      past: list.filter((b) => b.status === 'CONFIRMED' && new Date(b.event.startsAt).getTime() <= nowMs),
      cancelled: list.filter((b) => b.status === 'CANCELLED'),
    };
  }, [bookings, nowMs]);

  async function handleCancel(bookingId: string) {
    setActionError(undefined);
    setBusyId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((current) => current?.map((item) => (item.id === bookingId ? updated : item)));
    } catch (reason) {
      setActionError(reason instanceof ApiError ? reason.message : 'Could not cancel booking');
    } finally {
      setBusyId(undefined);
    }
  }

  if (!authLoading && !user) {
    return (
      <section className="shell page-space">
        <Unavailable title="Your bookings" detail="Sign in to view your bookings." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Faccount%2Fbookings">
          Sign in
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="shell page-space">
        <Unavailable title="Your bookings" detail={error} />
      </section>
    );
  }

  if (authLoading || !bookings) {
    return (
      <section className="shell page-space">
        <div className="skeleton h-56" />
      </section>
    );
  }

  const visible = grouped[tab];

  return (
    <DashboardShell sectionLabel="Account" title="My Bookings" items={customerSidebarItems}>
      <div className="flex flex-wrap gap-2 border-b border-ink/10 pb-3" role="tablist" aria-label="Booking categories">
        {(
          [
            ['upcoming', `Upcoming (${grouped.upcoming.length})`],
            ['past', `Past (${grouped.past.length})`],
            ['cancelled', `Cancelled (${grouped.cancelled.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === key ? 'bg-accent text-navy' : 'bg-white text-slate-600 hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="form-error mt-4" role="alert">
          {actionError}
        </p>
      )}

      {visible.length === 0 ? (
        <div className="mt-6">
          <Unavailable
            title={`No ${tab} bookings`}
            detail={
              tab === 'upcoming'
                ? 'Explore live events to book your next experience.'
                : `You have no ${tab} bookings at the moment.`
            }
          />
          {tab === 'upcoming' && (
            <Link className="button-primary mt-6" to="/events">
              Explore events
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {visible.map((booking) => (
            <article
              className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              key={booking.id}
            >
              <div className="flex items-center gap-4">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                  <EventImage src={booking.event.imageUrl} alt={booking.event.name} category={booking.event.category} />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">{booking.event.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{formatEventDate(booking.event.startsAt)}</p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    Booking ID: {booking.id} · {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
                    {formatInr(booking.totalPriceInr)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <StatusBadge status={booking.status} />
                <div className="flex flex-wrap gap-2">
                  <Link className="button-secondary px-3 py-1.5 text-xs" to={`/account/bookings/${booking.id}`}>
                    View Ticket
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTicketPass({
                        bookingId: booking.id,
                        eventName: booking.event.name,
                        startsAt: booking.event.startsAt,
                        venue: booking.event.venue,
                        city: booking.event.city,
                        tickets: booking.tickets,
                        totalPriceInr: booking.totalPriceInr,
                        status: booking.status,
                        attendeeName: user?.displayName,
                      })
                    }
                    className="button-secondary px-3 py-1.5 text-xs"
                  >
                    Download
                  </button>
                  {tab === 'upcoming' && (
                    <button
                      type="button"
                      disabled={busyId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      {busyId === booking.id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export function BookingDetailsPage() {
  const { bookingId = '' } = useParams();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchBookingById(bookingId)
      .then((data) => {
        if (!cancelled) setBooking(data);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load booking');
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  async function handleCancel() {
    if (!booking) return;
    setBusy(true);
    try {
      const updated = await cancelBooking(booking.id);
      setBooking(updated);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Could not cancel booking');
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardShell
      sectionLabel="Account"
      title="Ticket Details"
      items={customerSidebarItems}
      action={
        <Link to="/account/bookings" className="button-secondary px-4 py-2 text-xs">
          ← All Bookings
        </Link>
      }
    >
      {error && <Unavailable title="Booking details" detail={error} />}
      {!error && !booking && <div className="skeleton h-64" />}
      {booking && (
        <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
            <div>
              <p className="eyebrow mb-1">{booking.event.category}</p>
              <h2 className="font-display text-2xl font-bold text-ink">{booking.event.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{formatEventDate(booking.event.startsAt)}</p>
              <p className="text-sm text-slate-500">
                {booking.event.venue}, {booking.event.city}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Booking ID</p>
              <p className="mt-1 break-all font-mono text-xs font-bold text-ink">{booking.id}</p>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Tickets</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{booking.tickets}</p>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Unit Price</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{formatInr(booking.ticketPriceInr)}</p>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Amount</p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink">{formatInr(booking.totalPriceInr)}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                downloadTicketPass({
                  bookingId: booking.id,
                  eventName: booking.event.name,
                  startsAt: booking.event.startsAt,
                  venue: booking.event.venue,
                  city: booking.event.city,
                  tickets: booking.tickets,
                  totalPriceInr: booking.totalPriceInr,
                  status: booking.status,
                  attendeeName: booking.user?.displayName,
                })
              }
              className="button-primary"
            >
              Download Ticket
            </button>
            {booking.status === 'CONFIRMED' && new Date(booking.event.startsAt) > new Date() && (
              <>
                <Link to={`/checkout/${booking.id}`} className="button-secondary">
                  Payment Checkout
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCancel}
                  className="rounded-full border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  {busy ? 'Cancelling…' : 'Cancel Booking'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export function Unavailable({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="unavailable">
      <p className="eyebrow">Service status</p>
      <h2>{title}</h2>
      <p>{detail}</p>
    </section>
  );
}
