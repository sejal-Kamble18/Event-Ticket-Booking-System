import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../lib/api';
import { EventImage } from '../../components/EventImage';
import {
  type BookingRecord,
  createPaymentOrder,
  fetchBookingById,
  verifyPayment,
} from '../../lib/bookings';
import { formatEventDate, formatInr } from '../../lib/format';
import { brand } from '../../config/brand';
import { Unavailable } from './BookingsPage';
import { BookingStepper } from './TicketBookingPage';

type PaymentMethodId = 'razorpay' | 'card' | 'netbanking' | 'wallets';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open(): void };
  }
}

const paymentMethods: { id: PaymentMethodId; label: string; subtitle: string }[] = [
  { id: 'razorpay', label: 'Razorpay (UPI, Cards, Wallets)', subtitle: 'UPI, RuPay, Visa, Mastercard' },
  { id: 'card', label: 'Credit / Debit Card', subtitle: 'Processed via Razorpay Checkout' },
  { id: 'netbanking', label: 'Net Banking', subtitle: 'All major Indian banks' },
  { id: 'wallets', label: 'Wallets', subtitle: 'Supported mobile wallets' },
];

export function CheckoutPage() {
  const { bookingId = '' } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [error, setError] = useState<string>();
  const [paymentError, setPaymentError] = useState<string>();
  const [method, setMethod] = useState<PaymentMethodId>('razorpay');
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

  async function handlePay() {
    if (!booking) return;
    setPaymentError(undefined);
    setBusy(true);
    try {
      const order = await createPaymentOrder(booking.id);
      if (typeof window.Razorpay === 'function') {
        const razorpay = new window.Razorpay({
          key: order.keyId,
          amount: order.amountInPaise,
          currency: order.currency,
          name: brand.name,
          description: booking.event.name,
          order_id: order.orderId,
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            navigate(`/account/bookings/${booking.id}/confirmation`);
          },
        });
        razorpay.open();
      } else {
        setPaymentError(
          `Payment order ${order.orderId} created. Razorpay Checkout SDK is not loaded in this browser window.`,
        );
      }
    } catch (reason) {
      setPaymentError(
        reason instanceof ApiError
          ? reason.message
          : 'Online payment service is not configured on this environment.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <section className="shell page-space narrow">
        <Unavailable title="Checkout unavailable" detail={error} />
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

  return (
    <section className="shell py-10 sm:py-14">
      <div className="mx-auto max-w-4xl rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
        <BookingStepper step={3} />

        <div className="mb-8 flex items-center justify-between border-b border-ink/10 pb-4">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Secure Checkout</h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Encrypted
          </span>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Order Summary</h2>
            <div className="mt-4 rounded-2xl border border-ink/10 bg-paper p-5">
              <div className="flex items-center gap-4 border-b border-ink/10 pb-4">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                  <EventImage src={booking.event.imageUrl} alt={booking.event.name} category={booking.event.category} />
                </div>
                <div>
                  <p className="font-display font-bold text-ink">{booking.event.name}</p>
                  <p className="mt-1 text-xs text-slate-600">{formatEventDate(booking.event.startsAt)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    General Admission × {booking.tickets}
                  </span>
                  <span className="font-semibold text-ink">{formatInr(booking.totalPriceInr)}</span>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-extrabold text-ink">
                  <span>Total</span>
                  <span>{formatInr(booking.totalPriceInr)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-ink">Payment Method</h2>
            <div className="mt-4 grid gap-3" role="radiogroup" aria-label="Payment method">
              {paymentMethods.map((item) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    method === item.id ? 'border-accent bg-accent/5' : 'border-ink/10 bg-white hover:border-ink/25'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={method === item.id}
                    onChange={() => setMethod(item.id)}
                    className="mt-1 accent-gold"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {paymentError && (
          <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
            <p className="font-bold">Payment Gateway Status</p>
            <p className="mt-1">{paymentError}</p>
            <Link to={`/account/bookings/${booking.id}/confirmation`} className="mt-3 inline-block font-bold text-navy underline">
              Continue to Booking Confirmation →
            </Link>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 border-t border-ink/10 pt-6">
          <button type="button" disabled={busy} onClick={handlePay} className="button-primary w-full max-w-md py-3.5 text-base">
            {busy ? 'Initializing checkout…' : `Pay ${formatInr(booking.totalPriceInr)} Securely →`}
          </button>
          <p className="text-xs text-slate-500">Your payment is verified server-side via Razorpay signatures.</p>
        </div>
      </div>
    </section>
  );
}
