import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { adminSidebarItems } from '../../components/sidebar-items';
import { StatusBadge } from '../../components/StatusBadge';
import {
  type AdminBooking,
  type AdminEvent,
  type AdminOverview,
  type AdminPayment,
  type AdminUser,
  fetchAdminBookings,
  fetchAdminEvents,
  fetchAdminOverview,
  fetchAdminPayments,
  fetchAdminUsers,
  updateAdminEventStatus,
  updateAdminUserRole,
} from '../../lib/admin';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { type EventStatus, addEventSeats, deleteEvent } from '../../lib/events';
import { formatEventDate, formatInr } from '../../lib/format';
import { Unavailable } from '../bookings/BookingsPage';

export function AdminDashboardPage({
  section = 'overview',
}: {
  section?: 'overview' | 'events' | 'users' | 'bookings' | 'payments' | 'reports' | 'settings';
}) {
  const { user, loading: authLoading } = useAuth();
  const [overview, setOverview] = useState<AdminOverview>();
  const [users, setUsers] = useState<AdminUser[]>();
  const [events, setEvents] = useState<AdminEvent[]>();
  const [bookings, setBookings] = useState<AdminBooking[]>();
  const [payments, setPayments] = useState<AdminPayment[]>();
  const [error, setError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [actionNotice, setActionNotice] = useState<string>();
  const [seatAddValue, setSeatAddValue] = useState<Record<string, string>>({});

  useEffect(() => {
    if (authLoading || !user || user.role !== 'ADMIN') return;
    let cancelled = false;

    const load = async () => {
      try {
        if (section === 'overview' || section === 'reports') {
          const data = await fetchAdminOverview();
          if (!cancelled) setOverview(data);
        }
        if (section === 'events') {
          const data = await fetchAdminEvents();
          if (!cancelled) setEvents(data);
        }
        if (section === 'users') {
          const data = await fetchAdminUsers();
          if (!cancelled) setUsers(data);
        }
        if (section === 'bookings' || section === 'reports') {
          const data = await fetchAdminBookings();
          if (!cancelled) setBookings(data);
        }
        if (section === 'payments') {
          const data = await fetchAdminPayments();
          if (!cancelled) setPayments(data);
        }
      } catch (reason) {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load admin data');
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, section]);

  async function handleEventStatusChange(eventId: string, status: EventStatus) {
    setActionError(undefined);
    setActionNotice(undefined);
    try {
      const updated = await updateAdminEventStatus(eventId, status);
      setEvents((current) => current?.map((evt) => (evt.id === eventId ? updated : evt)));
      setActionNotice(`Updated status for ${updated.name}.`);
    } catch (reason) {
      setActionError(reason instanceof ApiError ? reason.message : 'Unable to update event status');
    }
  }

  async function handleAddSeats(eventId: string) {
    setActionError(undefined);
    setActionNotice(undefined);
    const raw = seatAddValue[eventId] ?? '25';
    const seats = Number(raw);
    if (!Number.isInteger(seats) || seats < 1) {
      setActionError('Seats to add must be a whole number of at least 1.');
      return;
    }
    try {
      const updated = await addEventSeats(eventId, seats);
      setEvents((current) =>
        current?.map((evt) => (evt.id === eventId ? { ...evt, seatsAvailable: updated.seatsAvailable } : evt)),
      );
      setActionNotice(`Added ${seats} seats to ${updated.name}.`);
    } catch (reason) {
      setActionError(reason instanceof ApiError ? reason.message : 'Unable to add seats');
    }
  }

  async function handleDeleteEvent(eventId: string, eventName: string) {
    setActionError(undefined);
    setActionNotice(undefined);
    try {
      await deleteEvent(eventId);
      setEvents((current) => current?.filter((evt) => evt.id !== eventId));
      setActionNotice(`Deleted ${eventName}.`);
    } catch (reason) {
      setActionError(reason instanceof ApiError ? reason.message : 'Unable to delete event');
    }
  }

  async function handleUserRoleChange(userId: string, role: 'CUSTOMER' | 'ADMIN') {
    setActionError(undefined);
    try {
      const updated = await updateAdminUserRole(userId, role);
      setUsers((current) => current?.map((u) => (u.id === userId ? updated : u)));
    } catch (reason) {
      setActionError(reason instanceof ApiError ? reason.message : 'Unable to update user role');
    }
  }

  const title =
    section === 'events'
      ? 'Manage Events'
      : section === 'users'
        ? 'Manage Users'
        : section === 'bookings'
          ? 'Platform Bookings'
          : section === 'payments'
            ? 'Transactions & Payments'
            : section === 'reports'
              ? 'Platform Reports'
              : section === 'settings'
                ? 'Platform Settings'
                : 'Platform Admin Dashboard';

  if (!authLoading && !user) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title={title} detail="Sign in with an administrator account to access platform administration." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Fadmin">
          Sign in
        </Link>
      </section>
    );
  }

  if (!authLoading && user && user.role !== 'ADMIN') {
    return (
      <section className="shell page-space narrow">
        <Unavailable title={title} detail="Administrator permission is required to view this workspace." />
      </section>
    );
  }

  if (error) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title={title} detail={error} />
      </section>
    );
  }

  return (
    <DashboardShell
      sectionLabel="Admin"
      title={title}
      items={adminSidebarItems}
      action={
        section === 'events' ? (
          <Link to="/admin/events/new" className="button-primary">
            + Create Event
          </Link>
        ) : undefined
      }
    >
      {actionError && (
        <p className="form-error mb-4" role="alert">
          {actionError}
        </p>
      )}
      {actionNotice && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800" role="status">
          {actionNotice}
        </p>
      )}
      {section === 'overview' && (
        <>
          {authLoading || !overview ? (
            <div className="skeleton h-72" />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard label="Total Users" value={overview.totalUsers.toLocaleString('en-IN')} />
                <KpiCard label="Total Events" value={overview.totalEvents.toLocaleString('en-IN')} />
                <KpiCard label="Total Revenue" value={formatInr(overview.totalRevenueInr)} />
                <KpiCard label="Pending / Failed Payments" value={String(overview.pendingRefunds)} />
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
                <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-ink">Revenue Overview</h2>
                    <span className="font-mono text-xs font-bold text-navy">{formatInr(overview.totalRevenueInr)}</span>
                  </div>
                  <RevenueChart points={overview.monthlyRevenue} />
                </div>

                <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-ink">Quick Actions</h2>
                  <div className="mt-4 grid gap-3">
                    <Link to="/admin/events/new" className="button-primary justify-start">
                      + Create Event
                    </Link>
                    <Link to="/admin/events" className="button-secondary justify-start">
                      Manage Events
                    </Link>
                    <Link to="/admin/users" className="button-secondary justify-start">
                      Manage Users
                    </Link>
                    <Link to="/admin/payments" className="button-secondary justify-start">
                      View Payments
                    </Link>
                    <Link to="/admin/reports" className="button-secondary justify-start">
                      View Reports
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {section === 'events' && (
        !events ? (
          <div className="skeleton h-64" />
        ) : events.length === 0 ? (
          <Unavailable title="No platform events yet" detail="Create an event to publish listings for customers." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {events.map((evt) => (
                  <tr key={evt.id}>
                    <td className="px-4 py-3 font-semibold text-ink">
                      <div>{evt.name}</div>
                      <div className="text-xs font-normal text-slate-500">{evt.venue}, {evt.city}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{evt.eventCode}</td>
                    <td className="px-4 py-3 text-slate-600">{formatEventDate(evt.startsAt)}</td>
                    <td className="px-4 py-3 font-semibold">{formatInr(evt.ticketPriceInr)}</td>
                    <td className="px-4 py-3 font-semibold">{evt.seatsAvailable}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${evt.name}`}
                        value={evt.status}
                        onChange={(e) => handleEventStatusChange(evt.id, e.target.value as EventStatus)}
                        className="rounded-lg border border-ink/15 bg-paper px-2.5 py-1 text-xs font-bold outline-none focus:border-accent"
                      >
                        <option value="PUBLISHED">Published</option>
                        <option value="DRAFT">Draft</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          aria-label={`Seats to add for ${evt.name}`}
                          value={seatAddValue[evt.id] ?? '25'}
                          onChange={(e) =>
                            setSeatAddValue((current) => ({ ...current, [evt.id]: e.target.value }))
                          }
                          className="w-16 rounded-lg border border-ink/15 bg-paper px-2 py-1 text-xs font-semibold outline-none focus:border-accent"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(evt.id)}
                          className="button-secondary px-2.5 py-1 text-xs"
                        >
                          + Seats
                        </button>
                        <Link
                          to={`/admin/events/${evt.id}/edit`}
                          className="button-secondary px-2.5 py-1 text-xs"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(evt.id, evt.name)}
                          className="rounded-full border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {section === 'users' && (
        !users ? (
          <div className="skeleton h-64" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{u.displayName}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-600">{formatEventDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Role for ${u.displayName}`}
                        value={u.role}
                        onChange={(e) => handleUserRoleChange(u.id, e.target.value as 'CUSTOMER' | 'ADMIN')}
                        className="rounded-lg border border-ink/15 bg-paper px-2.5 py-1 text-xs font-bold outline-none focus:border-accent"
                      >
                        <option value="CUSTOMER">Customer</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {section === 'bookings' && (
        !bookings ? (
          <div className="skeleton h-64" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Tickets</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{b.user.displayName}</td>
                    <td className="px-4 py-3 text-slate-600">{b.event.name}</td>
                    <td className="px-4 py-3">{b.tickets}</td>
                    <td className="px-4 py-3 font-bold">{formatInr(b.totalPriceInr)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {section === 'payments' && (
        !payments ? (
          <div className="skeleton h-64" />
        ) : payments.length === 0 ? (
          <Unavailable title="No payment transactions yet" detail="Razorpay payment orders and verifications will appear here once initiated." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-paper text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono text-xs">{p.gatewayOrderId ?? p.id}</td>
                    <td className="px-4 py-3">{p.booking.user.displayName}</td>
                    <td className="px-4 py-3 text-slate-600">{p.booking.event.name}</td>
                    <td className="px-4 py-3 font-bold">{formatInr(p.amountInr)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {section === 'reports' && (
        !overview ? (
          <div className="skeleton h-64" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
              <p className="eyebrow">Confirmed Volume</p>
              <p className="font-display text-3xl font-extrabold text-ink">{overview.totalBookings} bookings</p>
              <p className="mt-2 text-sm text-slate-600">Total gross confirmed revenue: {formatInr(overview.totalRevenueInr)}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
              <p className="eyebrow">Platform Reach</p>
              <p className="font-display text-3xl font-extrabold text-ink">{overview.totalUsers} users</p>
              <p className="mt-2 text-sm text-slate-600">Across {overview.totalEvents} platform events.</p>
            </div>
          </div>
        )
      )}

      {section === 'settings' && (
        <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-ink">Platform Configuration</h2>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as administrator <strong>{user?.email}</strong>. Environment secrets and Razorpay credentials are managed strictly on the backend server.
          </p>
        </div>
      )}
    </DashboardShell>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">{value}</p>
    </div>
  );
}

function RevenueChart({ points }: { points: { label: string; revenueInr: number }[] }) {
  if (points.length === 0) {
    return (
      <div className="mt-6 grid h-48 place-items-center rounded-2xl border border-dashed border-ink/15 bg-paper text-sm text-slate-500">
        Revenue trend appears once confirmed bookings are recorded.
      </div>
    );
  }

  const max = Math.max(...points.map((p) => p.revenueInr), 1);
  const width = 420;
  const height = 160;
  const stepX = points.length > 1 ? (width - 40) / (points.length - 1) : 0;

  const coords = points.map((p, index) => {
    const x = points.length === 1 ? width / 2 : 20 + index * stepX;
    const y = height - 24 - (p.revenueInr / max) * (height - 44);
    return { x, y, ...p };
  });

  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${height - 20} L ${coords[0].x} ${height - 20} Z`
      : '';

  return (
    <div className="mt-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full overflow-visible" role="img" aria-label="Revenue trend chart">
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5B800" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#F5B800" stopOpacity="0" />
          </linearGradient>
        </defs>
        {areaPath && <path d={areaPath} fill="url(#revFill)" />}
        {coords.length > 1 && <path d={linePath} fill="none" stroke="#0A1628" strokeWidth="3" strokeLinecap="round" />}
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#F5B800" stroke="#0A1628" strokeWidth="2" />
            <text x={c.x} y={height - 4} textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
