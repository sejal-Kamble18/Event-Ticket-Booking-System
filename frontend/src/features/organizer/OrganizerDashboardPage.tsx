import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { EventImage } from '../../components/EventImage';
import { organizerSidebarItems } from '../../components/sidebar-items';
import { StatusBadge } from '../../components/StatusBadge';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { type ManagedEventSummary, addEventSeats, fetchMyEvents } from '../../lib/events';
import { formatEventDate, formatInr } from '../../lib/format';
import { Unavailable } from '../bookings/BookingsPage';

export function OrganizerDashboardPage({
  view = 'dashboard',
}: {
  view?: 'dashboard' | 'events' | 'analytics' | 'earnings' | 'settings';
}) {
  const { user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState<ManagedEventSummary[]>();
  const [error, setError] = useState<string>();
  const [seatNotice, setSeatNotice] = useState<string>();

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    void fetchMyEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load your events');
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const totals = useMemo(() => {
    const list = events ?? [];
    const totalBookings = list.reduce((sum, evt) => sum + evt.confirmedBookingsCount, 0);
    const totalTicketsSold = list.reduce((sum, evt) => sum + evt.ticketsSold, 0);
    const totalRevenue = list.reduce((sum, evt) => sum + Number(evt.revenueInr), 0);
    return { totalEvents: list.length, totalBookings, totalTicketsSold, totalRevenue };
  }, [events]);

  async function handleQuickAddSeats(eventId: string, seats: number) {
    setSeatNotice(undefined);
    try {
      const updated = await addEventSeats(eventId, seats);
      setEvents((current) =>
        current?.map((item) => (item.id === eventId ? { ...item, seatsAvailable: updated.seatsAvailable } : item)),
      );
      setSeatNotice(`Added ${seats} seats to ${updated.name}.`);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Failed to add seats');
    }
  }

  const pageTitle =
    view === 'events'
      ? 'My Events'
      : view === 'analytics'
        ? 'Organizer Analytics'
        : view === 'earnings'
          ? 'Earnings Overview'
          : view === 'settings'
            ? 'Organizer Settings'
            : 'Organizer Dashboard';

  if (!authLoading && !user) {
    return (
      <section className="shell page-space">
        <Unavailable title={pageTitle} detail="Sign in to access your organizer workspace." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Forganizer">
          Sign in
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="shell page-space">
        <Unavailable title={pageTitle} detail={error} />
      </section>
    );
  }

  if (authLoading || !events) {
    return (
      <section className="shell page-space">
        <div className="skeleton h-64" />
      </section>
    );
  }

  return (
    <DashboardShell
      sectionLabel="Organizer"
      title={pageTitle}
      items={organizerSidebarItems}
      action={
        <Link to="/organizer/events/new" className="button-primary">
          Create Event
        </Link>
      }
    >
      {view === 'settings' ? (
        <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-ink">Organizer Profile</h2>
          <p className="mt-2 text-sm text-slate-600">
            Events you create are owned by <strong>{user?.displayName}</strong> ({user?.email}).
          </p>
          <Link to="/account/profile" className="button-secondary mt-5">
            Manage Account Profile →
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Events</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">{totals.totalEvents}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">{totals.totalBookings}</p>
              <p className="mt-1 text-xs text-slate-500">{totals.totalTicketsSold} tickets sold</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">{formatInr(totals.totalRevenue)}</p>
            </div>
          </div>

          {seatNotice && (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              {seatNotice}
            </p>
          )}

          {(view === 'analytics' || view === 'earnings') && events.length > 0 && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Bookings</th>
                    <th className="px-4 py-3">Tickets Sold</th>
                    <th className="px-4 py-3">Seats Left</th>
                    <th className="px-4 py-3">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {events.map((evt) => (
                    <tr key={evt.id}>
                      <td className="px-4 py-3 font-semibold text-ink">{evt.name}</td>
                      <td className="px-4 py-3"><StatusBadge status={evt.status} /></td>
                      <td className="px-4 py-3">{evt.confirmedBookingsCount}</td>
                      <td className="px-4 py-3">{evt.ticketsSold}</td>
                      <td className="px-4 py-3">{evt.seatsAvailable}</td>
                      <td className="px-4 py-3 font-bold text-ink">{formatInr(evt.revenueInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">Your Events</h2>
              {view === 'dashboard' && events.length > 0 && (
                <Link to="/organizer/events" className="text-link text-sm">
                  View All →
                </Link>
              )}
            </div>

            {events.length === 0 ? (
              <Unavailable
                title="No events created yet"
                detail="Create your first event to start selling tickets and tracking bookings."
              />
            ) : (
              <div className="grid gap-4">
                {(view === 'dashboard' ? events.slice(0, 5) : events).map((evt) => (
                  <article
                    key={evt.id}
                    className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                        <EventImage src={evt.imageUrl} alt={evt.name} category={evt.category} />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">{evt.name}</h3>
                        <p className="mt-0.5 text-sm text-slate-600">{formatEventDate(evt.startsAt)}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {evt.venue}, {evt.city} · {evt.seatsAvailable} seats left · {formatInr(evt.ticketPriceInr)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={evt.status} />
                      <Link to={`/organizer/events/${evt.id}/edit`} className="button-secondary px-3 py-1.5 text-xs">
                        Edit
                      </Link>
                      <Link to={`/organizer/events/${evt.id}/bookings`} className="button-secondary px-3 py-1.5 text-xs">
                        Bookings ({evt.confirmedBookingsCount})
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleQuickAddSeats(evt.id, 25)}
                        className="button-secondary px-3 py-1.5 text-xs"
                      >
                        +25 Seats
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  );
}
