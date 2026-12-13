import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { customerSidebarItems } from '../../components/sidebar-items';
import { StatusBadge } from '../../components/StatusBadge';
import { ApiError, api } from '../../lib/api';
import { type AuthUser, useAuth } from '../../lib/auth-context';
import { type BookingRecord, fetchMyBookings } from '../../lib/bookings';
import { formatEventDate } from '../../lib/format';
import { Unavailable } from '../bookings/BookingsPage';

export function AccountOverviewPage() {
  const { user, loading, savedIds } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!user) return;
    void fetchMyBookings()
      .then(setBookings)
      .catch(() => {});
  }, [user]);

  if (loading) return <section className="shell page-space"><div className="skeleton h-64" /></section>;
  if (!user) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title="Your account" detail="Sign in to view your account overview, bookings, and preferences." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Faccount">Sign in</Link>
      </section>
    );
  }

  const upcomingCount = bookings.filter(
    (b) => b.status === 'CONFIRMED' && new Date(b.event.startsAt).getTime() > nowMs,
  ).length;

  return (
    <DashboardShell sectionLabel="Account" title={`Welcome, ${user.displayName}`} items={customerSidebarItems}>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Upcoming Bookings</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">{upcomingCount}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">{bookings.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Saved Events</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">{savedIds.length}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/account/bookings" className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm transition hover:border-accent">
          <p className="eyebrow">Tickets</p>
          <h2 className="font-display text-xl font-bold text-ink">Manage My Bookings</h2>
          <p className="mt-2 text-sm text-slate-600">View upcoming passes, download tickets, or cancel eligible bookings.</p>
        </Link>
        <Link to="/organizer" className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm transition hover:border-accent">
          <p className="eyebrow">Host Events</p>
          <h2 className="font-display text-xl font-bold text-ink">Organizer Workspace</h2>
          <p className="mt-2 text-sm text-slate-600">Create events, adjust seat inventory, and track attendee bookings.</p>
        </Link>
      </div>
    </DashboardShell>
  );
}

export function ProfileSettingsPage({ title = 'Profile Settings' }: { title?: string }) {
  const { user, loading, updateLocalUser } = useAuth();

  if (loading) return <section className="shell page-space"><div className="skeleton h-64" /></section>;
  if (!user) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title={title} detail="Sign in to view and update your profile settings." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Faccount%2Fprofile">Sign in</Link>
      </section>
    );
  }

  return (
    <DashboardShell sectionLabel="Account" title={title} items={customerSidebarItems}>
      <ProfileSettingsForm
        key={`${user.id}-${user.displayName}-${user.emailNotifications}-${user.eventRecommendations}-${user.smsNotifications}`}
        user={user}
        onUpdated={updateLocalUser}
      />
    </DashboardShell>
  );
}

function ProfileSettingsForm({
  user,
  onUpdated,
}: {
  user: AuthUser;
  onUpdated: (user: AuthUser) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [emailNotifications, setEmailNotifications] = useState(user.emailNotifications ?? true);
  const [eventRecommendations, setEventRecommendations] = useState(user.eventRecommendations ?? true);
  const [smsNotifications, setSmsNotifications] = useState(user.smsNotifications ?? false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState<string>();

  async function saveChanges(event?: FormEvent) {
    if (event) event.preventDefault();
    setNotice(undefined);
    setError(undefined);
    setBusy(true);
    try {
      const response = await api<{ data: AuthUser }>('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName: displayName.trim(),
          emailNotifications,
          eventRecommendations,
          smsNotifications,
        }),
      });
      onUpdated(response.data);
      setEditing(false);
      setNotice('Profile settings saved.');
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Unable to save settings');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={saveChanges} className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-accent font-display text-2xl font-bold text-navy">
            {user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <div>
            {editing ? (
              <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                Display Name
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="rounded-xl border border-ink/15 bg-paper px-3 py-2 text-base font-bold text-ink outline-none focus:border-accent"
                />
              </label>
            ) : (
              <h2 className="font-display text-2xl font-bold text-ink">{user.displayName}</h2>
            )}
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <button type="button" onClick={() => setEditing((current) => !current)} className="button-secondary">
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      <div className="mt-6">
        <h3 className="font-display text-lg font-bold text-ink">Preferences</h3>
        <div className="mt-4 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-paper px-5">
          <ToggleRow
            label="Email Notifications"
            description="Receive booking confirmations and schedule updates by email."
            checked={emailNotifications}
            onChange={setEmailNotifications}
          />
          <ToggleRow
            label="Event Recommendations"
            description="Get notified when matching events are published in your city."
            checked={eventRecommendations}
            onChange={setEventRecommendations}
          />
          <ToggleRow
            label="SMS Notifications"
            description="Receive urgent venue or gate alerts via SMS when enabled."
            checked={smsNotifications}
            onChange={setSmsNotifications}
          />
        </div>
      </div>

      {error && (
        <p className="form-error mt-4" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {notice}
        </p>
      )}

      <div className="mt-6">
        <button type="submit" disabled={busy} className="button-primary w-full sm:w-auto sm:min-w-52">
          {busy ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
      <div>
        <span className="block text-sm font-bold text-ink">{label}</span>
        <span className="text-xs text-slate-500">{description}</span>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-gold"
      />
    </label>
  );
}

export function NotificationsPage() {
  const { user, loading } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  useEffect(() => {
    if (!user) return;
    void fetchMyBookings().then(setBookings).catch(() => {});
  }, [user]);

  if (loading) return <section className="shell page-space"><div className="skeleton h-64" /></section>;
  if (!user) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title="Notifications" detail="Sign in to view booking updates and notification activity." />
        <Link className="button-primary mt-6" to="/login?redirect=%2Faccount%2Fnotifications">Sign in</Link>
      </section>
    );
  }

  return (
    <DashboardShell sectionLabel="Account" title="Notifications" items={customerSidebarItems}>
      {bookings.length === 0 ? (
        <Unavailable title="No notifications yet" detail="Real booking confirmations and cancellations appear here as you book events." />
      ) : (
        <div className="grid gap-3">
          {bookings.map((booking) => (
            <div key={booking.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
              <div>
                <p className="font-display font-bold text-ink">
                  {booking.status === 'CONFIRMED' ? 'Booking confirmed' : 'Booking cancelled'}: {booking.event.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatEventDate(booking.createdAt)} · {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={booking.status} />
                <Link to={`/account/bookings/${booking.id}`} className="text-link text-sm">View →</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
