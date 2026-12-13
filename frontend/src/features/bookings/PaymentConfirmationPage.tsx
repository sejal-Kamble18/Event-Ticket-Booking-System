import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { EventImage } from '../../components/EventImage';
import { ApiError } from '../../lib/api';
import { type BookingRecord, fetchBookingById } from '../../lib/bookings';
import { downloadTicketPass, formatEventDate, formatInr } from '../../lib/format';
import { Unavailable } from './BookingsPage';

export function PaymentConfirmationPage() {
  const { bookingId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    void fetchBookingById(bookingId)
      .then((data) => {
        if (!cancelled) setBooking(data);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load booking confirmation');
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  if (error) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title="Confirmation unavailable" detail={error} />
      </section>
    );
  }

  if (!booking) {
    return (
      <section className="shell page-space narrow">
        <div className="skeleton h-80" />
      </section>
    );
  }

  const latestPayment = booking.payments?.[0];
  const isPaid = latestPayment?.status === 'PAID';
  const settlementParam = searchParams.get('settlement');

  return (
    <section className="shell py-12 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.8">
            <path d="m5 12 4.5 4.5L19 7" />
          </svg>
        </div>

        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {isPaid ? 'Payment Successful!' : 'Booking Confirmed!'}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          {isPaid
            ? 'Your payment has been verified and your booking is confirmed.'
            : 'Your seats are reserved under your account.'}
        </p>

        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-ink/10 bg-paper p-5 text-left sm:flex-row sm:items-center">
          <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl sm:w-32">
            <EventImage src={booking.event.imageUrl} alt={booking.event.name} category={booking.event.category} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">{booking.event.name}</h2>
              <StatusBadge status={booking.status} />
            </div>
            <p className="mt-1 text-sm text-slate-600">{formatEventDate(booking.event.startsAt)}</p>
            <p className="mt-1 font-mono text-xs text-slate-500">Booking ID: {booking.id}</p>
            <p className="mt-2 text-sm font-semibold text-ink">
              {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'} · {formatInr(booking.totalPriceInr)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isPaid
                ? 'Payment Status: Paid Online'
                : booking.status === 'CANCELLED'
                  ? 'Booking Cancelled'
                  : settlementParam === 'upi_direct'
                    ? 'Settlement: Direct UPI Transfer (verify reference at check-in)'
                    : 'Settlement: Pay at Venue'}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
          <Link to="/account/bookings" className="button-secondary">
            View My Bookings
          </Link>
        </div>
      </div>
    </section>
  );
}
