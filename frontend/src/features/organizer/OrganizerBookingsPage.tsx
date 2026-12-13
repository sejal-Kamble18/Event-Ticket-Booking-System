import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { organizerSidebarItems } from '../../components/sidebar-items';
import { StatusBadge } from '../../components/StatusBadge';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import {
  type OrganizerBookingRecord,
  fetchEventBookings,
  fetchOrganizerBookings,
} from '../../lib/bookings';
import { type ManagedEventSummary, fetchMyEvents } from '../../lib/events';
import { formatEventDate, formatInr } from '../../lib/format';
import { Unavailable } from '../bookings/BookingsPage';

export function OrganizerBookingsPage() {
  const { eventId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<OrganizerBookingRecord[]>();
  const [events, setEvents] = useState<ManagedEventSummary[]>([]);
  const [chosenEventId, setChosenEventId] = useState<string>();
  const [statusTab, setStatusTab] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
  const [activeBooking, setActiveBooking] = useState<OrganizerBookingRecord | null>(null);
  const [error, setError] = useState<string>();

  const selectedEventId = chosenEventId ?? eventId ?? 'all';

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    void fetchMyEvents()
      .then((list) => {
        if (!cancelled) setEvents(list);
      })
      .catch(() => {});

    const request =
      selectedEventId !== 'all' ? fetchEventBookings(selectedEventId) : fetchOrganizerBookings();
    void request
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load bookings');
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, selectedEventId]);

  const filtered = useMemo(() => {
    const list = bookings ?? [];
    if (statusTab === 'ALL') return list;
    return list.filter((b) => b.status === statusTab);
  }, [bookings, statusTab]);

  const selectedEventName = events.find((e) => e.id === selectedEventId)?.name;
  const pageTitle = selectedEventName ? `Event Bookings – ${selectedEventName}` : 'Event Bookings';

  if (!authLoading && !user) {
    return (
      <section className="shell page-space">
        <Unavailable title="Organizer bookings" detail="Sign in to view attendee bookings." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Forganizer%2Fbookings">
          Sign in
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="shell page-space">
        <Unavailable title="Organizer bookings" detail={error} />
      </section>
    );
  }

  return (
    <DashboardShell sectionLabel="Organizer" title={pageTitle} items={organizerSidebarItems}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Booking status filter">
          {(
            [
              ['ALL', 'All Bookings'],
              ['CONFIRMED', 'Confirmed'],
              ['CANCELLED', 'Cancelled'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={statusTab === key}
              onClick={() => setStatusTab(key)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                statusTab === key ? 'bg-accent text-navy' : 'bg-white text-slate-600 hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {events.length > 0 && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <span>Event:</span>
            <select
              value={selectedEventId}
              onChange={(e) => setChosenEventId(e.target.value)}
              className="rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-accent"
            >
              <option value="all">All My Events</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {authLoading || !bookings ? (
        <div className="skeleton h-64" />
      ) : filtered.length === 0 ? (
        <Unavailable title="No bookings found" detail="Bookings made for your events will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Customer</th>
                {selectedEventId === 'all' && <th className="px-4 py-3">Event</th>}
                <th className="px-4 py-3">Tickets</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((booking, index) => (
                <tr key={booking.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{index + 1}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{booking.user.displayName}</p>
                    <p className="text-xs text-slate-500">{booking.user.email}</p>
                  </td>
                  {selectedEventId === 'all' && <td className="px-4 py-3 text-slate-600">{booking.event.name}</td>}
                  <td className="px-4 py-3 font-semibold">{booking.tickets}</td>
                  <td className="px-4 py-3 font-bold text-ink">{formatInr(booking.totalPriceInr)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setActiveBooking(booking)}
                      className="text-link text-sm font-bold"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Booking inspection"
          className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow mb-1">Booking Detail</p>
                <h3 className="font-display text-xl font-bold text-ink">{activeBooking.user.displayName}</h3>
                <p className="text-xs text-slate-500">{activeBooking.user.email}</p>
              </div>
              <StatusBadge status={activeBooking.status} />
            </div>
            <dl className="mt-5 grid gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Booking ID</dt>
                <dd className="font-mono text-xs font-bold">{activeBooking.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tickets</dt>
                <dd className="font-semibold">{activeBooking.tickets}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Amount</dt>
                <dd className="font-bold">{formatInr(activeBooking.totalPriceInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Booked On</dt>
                <dd>{formatEventDate(activeBooking.createdAt)}</dd>
              </div>
            </dl>
            <button type="button" onClick={() => setActiveBooking(null)} className="button-primary mt-6 w-full">
              Close
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
