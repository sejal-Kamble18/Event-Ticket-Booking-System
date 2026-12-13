import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DashboardShell } from "../../components/DashboardShell";
import { EventImage } from "../../components/EventImage";
import { adminSidebarItems, organizerSidebarItems } from "../../components/sidebar-items";
import { ApiError } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";
import {
  type EventStatus,
  type EventSummary,
  createEvent,
  deleteEvent,
  fetchManagedEvent,
  updateEvent,
} from "../../lib/events";
import { formatInr, toDateTimeLocalValue } from "../../lib/format";
import { Unavailable } from "../bookings/BookingsPage";

const categoryOptions = [
  "Charity",
  "Education",
  "Healthcare",
  "Culture",
  "Entertainment",
  "Business",
  "Communities",
  "Conference",
  "Sports",
  "Music",
  "Technology",
  "Food",
  "Comedy",
  "Arts",
];

export function EventFormPage({
  mode,
  scope = "organizer",
}: {
  mode: "create" | "edit";
  scope?: "organizer" | "admin";
}) {
  const { eventId = "" } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [loaded, setLoaded] = useState<{
    id: string;
    event?: EventSummary;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (mode !== "edit" || authLoading || !user) return;
    let cancelled = false;
    void fetchManagedEvent(eventId)
      .then((evt) => {
        if (!cancelled) setLoaded({ id: eventId, event: evt });
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoaded({
            id: eventId,
            error:
              reason instanceof ApiError
                ? reason.message
                : "Unable to load event",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mode, eventId, authLoading, user]);

  if (!authLoading && !user) {
    const redirectPath =
      scope === "admin" ? "/admin/events/new" : "/organizer/events/new";
    return (
      <section className="shell page-space narrow">
        <Unavailable
          title={mode === "create" ? "Create New Event" : "Edit Event"}
          detail="Sign in with an administrator account to create or manage events."
        />
        <Link
          className="button-primary mt-6"
          to={`/login?redirect=${encodeURIComponent(redirectPath)}`}
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (!authLoading && user && user.role !== "ADMIN") {
    return (
      <section className="shell page-space narrow">
        <Unavailable
          title={mode === "create" ? "Create New Event" : "Edit Event"}
          detail="Administrator permission is required to create or manage platform events."
        />
      </section>
    );
  }

  const editData = mode === "edit" && loaded?.id === eventId ? loaded : null;
  const loading = authLoading || (mode === "edit" && !editData);

  return (
    <DashboardShell
      sectionLabel={scope === "admin" ? "Admin" : "Organizer"}
      title={mode === "create" ? "Create New Event" : "Edit Event"}
      items={scope === "admin" ? adminSidebarItems : organizerSidebarItems}
    >
      {loading ? (
        <div className="skeleton h-96" />
      ) : editData?.error ? (
        <Unavailable title="Edit Event" detail={editData.error} />
      ) : (
        <EventFormInner
          key={editData?.event?.id ?? "create"}
          mode={mode}
          scope={scope}
          initialEvent={editData?.event}
        />
      )}
    </DashboardShell>
  );
}

function EventFormInner({
  mode,
  scope,
  initialEvent,
}: {
  mode: "create" | "edit";
  scope: "organizer" | "admin";
  initialEvent?: EventSummary;
}) {
  const navigate = useNavigate();
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? "");
  const [category, setCategory] = useState(initialEvent?.category ?? "Music");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [city, setCity] = useState(initialEvent?.city ?? "");
  const [startsAt, setStartsAt] = useState(
    initialEvent ? toDateTimeLocalValue(initialEvent.startsAt) : "",
  );
  const [ticketTypes, setTicketTypes] = useState(
    () =>
      initialEvent?.ticketTypes?.map((ticketType) => ({
        name: ticketType.name,
        priceInr: ticketType.priceInr,
        capacity: String(ticketType.capacity),
      })) ?? [
        {
          name: "General Admission",
          priceInr: initialEvent?.ticketPriceInr ?? "1499",
          capacity: String(initialEvent?.seatsAvailable ?? 100),
        },
      ],
  );
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? "PUBLISHED",
  );
  const [imageUrl, setImageUrl] = useState(initialEvent?.imageUrl ?? "");
  const [description, setDescription] = useState(
    initialEvent?.description ?? "",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const seatsAvailable = ticketTypes.reduce(
    (total, ticketType) => total + (Number(ticketType.capacity) || 0),
    0,
  );
  const ticketPriceInr = ticketTypes[0]?.priceInr ?? "0";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (seatsAvailable > 1_000_000) {
      setError("The combined ticket capacity cannot exceed 1,000,000 seats.");
      return;
    }
    setBusy(true);
    try {
      const isoDate = new Date(startsAt).toISOString();
      const ticketTypePayload = ticketTypes.map((ticketType) => ({
        name: ticketType.name.trim(),
        priceInr: Number(ticketType.priceInr),
        capacity: Number(ticketType.capacity),
      }));
      if (mode === "create") {
        await createEvent({
          eventCode: eventCode.trim().toUpperCase(),
          name: name.trim(),
          category,
          venue: venue.trim(),
          city: city.trim(),
          startsAt: isoDate,
          ticketPriceInr: Number(ticketPriceInr),
          seatsAvailable,
          ticketTypes: ticketTypePayload,
          status,
          ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
          ...(description.trim() ? { description: description.trim() } : {}),
        });
      } else if (initialEvent) {
        await updateEvent(initialEvent.id, {
          eventCode: eventCode.trim().toUpperCase(),
          name: name.trim(),
          category,
          venue: venue.trim(),
          city: city.trim(),
          startsAt: isoDate,
          ticketPriceInr: Number(ticketPriceInr),
          seatsAvailable: Number(seatsAvailable),
          ticketTypes: ticketTypePayload,
          status,
          imageUrl: imageUrl.trim(),
          description: description.trim(),
        });
      }
      navigate(scope === "admin" ? "/admin/events" : "/organizer");
    } catch (reason) {
      setError(
        reason instanceof ApiError ? reason.message : "Unable to save event",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!initialEvent) return;
    setError(undefined);
    setBusy(true);
    try {
      await deleteEvent(initialEvent.id);
      navigate(scope === "admin" ? "/admin/events" : "/organizer");
    } catch (reason) {
      setError(
        reason instanceof ApiError ? reason.message : "Unable to delete event",
      );
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-bold text-ink">
            Event Name *
            <input
              required
              minLength={3}
              maxLength={180}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer Music Festival"
              className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-bold text-ink">
              Event Code *
              <input
                required
                pattern="[A-Za-z0-9-]{4,24}"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value.toUpperCase())}
                placeholder="SUMMER-2026"
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 font-mono text-sm font-normal uppercase outline-none focus:border-accent"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-bold text-ink">
              Category *
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-bold text-ink">
              Venue *
              <input
                required
                minLength={2}
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Jawaharlal Nehru Stadium"
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-bold text-ink">
              City *
              <input
                required
                minLength={2}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="New Delhi"
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
              />
            </label>
          </div>

          <div className="grid gap-4">
            <label className="grid gap-1.5 text-sm font-bold text-ink sm:col-span-1">
              Date & Time *
              <input
                required
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="rounded-xl border border-ink/15 bg-paper px-3 py-2.5 text-sm font-normal outline-none focus:border-accent"
              />
            </label>
          </div>

          <fieldset className="grid gap-4 rounded-2xl border border-ink/10 bg-paper p-4 sm:p-5">
            <legend className="px-2 font-display text-lg font-bold text-ink">
              Ticket types and capacity
            </legend>
            <p className="text-sm leading-6 text-slate-600">
              Add at least one ticket type. Total event capacity is calculated
              from the ticket capacities. Ticket types cannot be changed after
              confirmed bookings exist.
            </p>
            {ticketTypes.map((ticketType, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-ink/10 bg-white p-4 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-end"
              >
                <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                  Ticket name
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={ticketType.name}
                    onChange={(event) => {
                      setTicketTypes((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, name: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    className="rounded-lg border border-ink/15 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-accent"
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                  Price (INR)
                  <input
                    required
                    type="number"
                    min="0.01"
                    max="10000000"
                    step="0.01"
                    value={ticketType.priceInr}
                    onChange={(event) => {
                      setTicketTypes((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, priceInr: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    className="rounded-lg border border-ink/15 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-accent"
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                  Capacity
                  <input
                    required
                    type="number"
                    min="1"
                    max="1000000"
                    step="1"
                    value={ticketType.capacity}
                    onChange={(event) => {
                      setTicketTypes((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, capacity: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    className="rounded-lg border border-ink/15 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-accent"
                  />
                </label>
                <button
                  type="button"
                  disabled={ticketTypes.length <= 1}
                  onClick={() =>
                    setTicketTypes((current) =>
                      current.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={ticketTypes.length >= 10}
                onClick={() =>
                  setTicketTypes((current) => [
                    ...current,
                    { name: "", priceInr: "0", capacity: "1" },
                  ])
                }
                className="button-secondary disabled:opacity-40"
              >
                + Add ticket type
              </button>
              <p className="text-sm font-bold text-slate-600">
                {seatsAvailable} total seats · from ₹{ticketPriceInr}
              </p>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-bold text-ink">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-bold text-ink">
              Cover Image URL (optional)
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm font-bold text-ink">
            Description
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the experience, lineup, and entry instructions..."
              className="rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm font-normal outline-none focus:border-accent"
            />
          </label>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Live Card Preview
          </p>
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-paper">
            <div className="h-44 overflow-hidden bg-ink">
              <EventImage
                src={imageUrl}
                alt="Event cover preview"
                category={category}
              />
            </div>
            <div className="p-4">
              <p className="eyebrow mb-1">{category}</p>
              <p className="font-display text-lg font-bold text-ink">
                {name || "Your Event Name"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {venue || "Venue"}, {city || "City"}
              </p>
              <p className="mt-3 font-display text-lg font-extrabold text-ink">
                {formatInr(ticketPriceInr)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p className="form-error mt-5" role="alert">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
        <div className="flex gap-3">
          <Link
            to={scope === "admin" ? "/admin/events" : "/organizer"}
            className="button-secondary"
          >
            Cancel
          </Link>
          {mode === "edit" && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="rounded-full border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
            >
              Delete Event
            </button>
          )}
        </div>
        <button type="submit" disabled={busy} className="button-primary">
          {busy
            ? "Saving…"
            : mode === "create"
              ? "Create Event →"
              : "Save Changes →"}
        </button>
      </div>
    </form>
  );
}
