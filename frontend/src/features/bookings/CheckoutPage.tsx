import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../lib/api';
import { EventImage } from '../../components/EventImage';
import {
  type BookingRecord,
  type PaymentConfig,
  createPaymentOrder,
  fetchBookingById,
  fetchPaymentConfig,
  verifyPayment,
} from '../../lib/bookings';
import { formatEventDate, formatInr } from '../../lib/format';
import { brand } from '../../config/brand';
import { Unavailable } from './BookingsPage';
import { BookingStepper } from './TicketBookingPage';

type PaymentMethodId = 'razorpay' | 'upi_direct' | 'pay_at_venue';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open(): void };
  }
}

const defaultPaymentConfig: PaymentConfig = {
  razorpayConfigured: false,
  upiConfigured: false,
  availableMethods: ['UPI_DIRECT', 'PAY_AT_VENUE'],
};

const UPI_VPA_PATTERN = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window.Razorpay === 'function') return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(typeof window.Razorpay === 'function'), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => resolve(typeof window.Razorpay === 'function');
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function buildUpiIntentUrl(vpa: string, payeeName: string, amountInr: string, bookingId: string, eventName: string): string {
  const params = new URLSearchParams({
    pa: vpa.trim(),
    pn: payeeName.trim(),
    am: Number(amountInr).toFixed(2),
    cu: 'INR',
    tn: `Booking ${bookingId} - ${eventName}`.slice(0, 80),
  });
  return `upi://pay?${params.toString()}`;
}

export function CheckoutPage() {
  const { bookingId = '' } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(defaultPaymentConfig);
  const [error, setError] = useState<string>();
  const [paymentError, setPaymentError] = useState<string>();
  const [method, setMethod] = useState<PaymentMethodId>('upi_direct');
  const [customUpiVpa, setCustomUpiVpa] = useState('');
  const [copiedNote, setCopiedNote] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetchBookingById(bookingId),
      fetchPaymentConfig().catch(() => defaultPaymentConfig),
    ])
      .then(([bookingData, configData]) => {
        if (cancelled) return;
        setBooking(bookingData);
        const normalizedConfig = configData ?? defaultPaymentConfig;
        setPaymentConfig(normalizedConfig);
        setMethod(normalizedConfig.razorpayConfigured ? 'razorpay' : 'upi_direct');
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof ApiError ? reason.message : 'Unable to load booking');
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  const activeUpiVpa = (paymentConfig.upiVpa ?? customUpiVpa).trim();
  const validUpiVpa = UPI_VPA_PATTERN.test(activeUpiVpa);

  async function handleCopyUpiLink(upiUrl: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(upiUrl);
        setCopiedNote('UPI payment link copied');
      } else {
        setCopiedNote(upiUrl);
      }
    } catch {
      setCopiedNote('Copy the UPI ID above to pay from your UPI app');
    }
    window.setTimeout(() => setCopiedNote(undefined), 3000);
  }

  async function handleCheckout() {
    if (!booking) return;
    setPaymentError(undefined);

    if (method === 'pay_at_venue' || method === 'upi_direct') {
      navigate(`/account/bookings/${booking.id}/confirmation?settlement=${method}`);
      return;
    }

    setBusy(true);
    try {
      const order = await createPaymentOrder(booking.id);
      const sdkLoaded = await loadRazorpayCheckoutScript();
      if (sdkLoaded && typeof window.Razorpay === 'function') {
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
          `Payment order ${order.orderId} created, but the Razorpay Checkout SDK could not be loaded in this browser window.`,
        );
      }
    } catch (reason) {
      setPaymentError(
        reason instanceof ApiError
          ? reason.message
          : 'Online payment checkout is currently unavailable.',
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

  const methodOptions: Array<{ id: PaymentMethodId; label: string; subtitle: string }> = [
    ...(paymentConfig.razorpayConfigured
      ? [
          {
            id: 'razorpay' as const,
            label: 'Razorpay (UPI, Cards, Net Banking, Wallets)',
            subtitle: 'Verified online payment via Razorpay Checkout',
          },
        ]
      : []),
    {
      id: 'upi_direct',
      label: paymentConfig.upiVpa
        ? `Direct UPI App (${paymentConfig.upiVpa})`
        : 'Direct UPI App (GPay, PhonePe, Paytm, BHIM)',
      subtitle: 'Pay directly via upi://pay deep link — no Razorpay or gateway keys required',
    },
    {
      id: 'pay_at_venue',
      label: 'Pay at Venue / Counter',
      subtitle: 'Seats are reserved immediately; pay at event check-in without gateway keys',
    },
  ];

  const upiHref = validUpiVpa
    ? buildUpiIntentUrl(
        activeUpiVpa,
        paymentConfig.upiPayeeName ?? brand.name,
        booking.totalPriceInr,
        booking.id,
        booking.event.name,
      )
    : undefined;

  return (
    <section className="shell py-10 sm:py-14">
      <div className="mx-auto max-w-4xl rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
        <BookingStepper step={3} />

        <div className="mb-8 flex items-center justify-between border-b border-ink/10 pb-4">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Reservation &amp; Checkout</h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Booking {booking.status}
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
                    Tickets × {booking.tickets}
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
            <h2 className="font-display text-lg font-bold text-ink">Settlement Option</h2>
            <div className="mt-4 grid gap-3" role="radiogroup" aria-label="Payment method">
              {methodOptions.map((item) => (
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

            {method === 'upi_direct' && (
              <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/5 p-4 text-xs text-slate-700">
                <p className="font-bold text-ink">Direct UPI App Link (No Gateway Keys Required)</p>
                {!paymentConfig.upiVpa && (
                  <div className="mt-2">
                    <label htmlFor="upi-vpa-input" className="block font-semibold text-ink">
                      Organizer / Payee UPI ID (VPA)
                    </label>
                    <input
                      id="upi-vpa-input"
                      type="text"
                      value={customUpiVpa}
                      onChange={(event) => setCustomUpiVpa(event.target.value)}
                      placeholder="organizer@okicici"
                      className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Enter the organizer&apos;s UPI ID (or set <code className="font-mono">UPI_VPA</code> in <code className="font-mono">.env</code> to pre-fill).
                    </p>
                  </div>
                )}

                {upiHref ? (
                  <div className="mt-3 space-y-2">
                    <p>
                      Pay <strong>{formatInr(booking.totalPriceInr)}</strong> to{' '}
                      <span className="font-mono font-semibold">{activeUpiVpa}</span> with reference{' '}
                      <span className="font-mono font-semibold">{booking.id}</span>.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a href={upiHref} className="button-secondary px-3 py-1.5 text-xs">
                        Open UPI App →
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyUpiLink(upiHref)}
                        className="button-secondary px-3 py-1.5 text-xs"
                      >
                        Copy UPI Link
                      </button>
                      {copiedNote && <span className="font-semibold text-navy">{copiedNote}</span>}
                    </div>
                  </div>
                ) : (
                  activeUpiVpa.length > 0 && (
                    <p className="mt-2 font-semibold text-amber-800">
                      Enter a valid UPI ID such as <span className="font-mono">name@bank</span> to generate the deep link.
                    </p>
                  )
                )}
              </div>
            )}
          </div>
        </div>

        {paymentError && (
          <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
            <p className="font-bold">Payment Gateway Notice</p>
            <p className="mt-1">{paymentError}</p>
            <Link to={`/account/bookings/${booking.id}/confirmation`} className="mt-3 inline-block font-bold text-navy underline">
              Continue to Booking Confirmation →
            </Link>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 border-t border-ink/10 pt-6">
          {booking.status === 'CANCELLED' ? (
            <Link to="/account/bookings" className="button-secondary">
              Booking Cancelled — View My Bookings
            </Link>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={handleCheckout}
              className="button-primary w-full max-w-md py-3.5 text-base"
            >
              {busy
                ? 'Initializing checkout…'
                : method === 'razorpay'
                  ? `Pay ${formatInr(booking.totalPriceInr)} via Razorpay →`
                  : 'Confirm Reservation & View Ticket Pass →'}
            </button>
          )}
          <p className="text-xs text-slate-500">
            {method === 'razorpay'
              ? 'Online payments are verified server-side via Razorpay HMAC signatures.'
              : 'Your confirmed booking pass is generated immediately with no gateway keys required.'}
          </p>
        </div>
      </div>
    </section>
  );
}
