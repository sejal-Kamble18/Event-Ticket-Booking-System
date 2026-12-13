import { api } from './api';
import type { EventSummary } from './events';

export type PaymentRecord = {
  id: string;
  bookingId: string;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  amountInr: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  createdAt: string;
};

export type BookingRecord = {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  ticketPriceInr: string;
  totalPriceInr: string;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  cancelledAt?: string | null;
  event: EventSummary;
  payments?: PaymentRecord[];
  user?: { id: string; displayName: string; email: string };
};

export type OrganizerBookingRecord = BookingRecord & {
  user: { id: string; displayName: string; email: string };
};

export type PaymentOrderResponse = {
  paymentId: string;
  orderId: string;
  keyId: string;
  amountInPaise: number;
  currency: string;
};

export async function createBooking(eventId: string, tickets: number, ticketTypeId?: string): Promise<BookingRecord> {
  const response = await api<{ data: BookingRecord }>(`/api/events/${encodeURIComponent(eventId)}/book`, {
    method: 'POST',
    body: JSON.stringify({ tickets, ...(ticketTypeId ? { ticketTypeId } : {}) }),
  });
  return response.data;
}

export async function fetchMyBookings(): Promise<BookingRecord[]> {
  const response = await api<{ data: BookingRecord[] }>('/api/bookings/me');
  return response.data;
}

export async function fetchBookingById(bookingId: string): Promise<BookingRecord> {
  const response = await api<{ data: BookingRecord }>(`/api/bookings/${encodeURIComponent(bookingId)}`);
  return response.data;
}

export async function cancelBooking(bookingId: string): Promise<BookingRecord> {
  const response = await api<{ data: BookingRecord }>(`/api/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'POST',
  });
  return response.data;
}

export async function fetchEventBookings(eventId: string): Promise<OrganizerBookingRecord[]> {
  const response = await api<{ data: OrganizerBookingRecord[] }>(`/api/events/${encodeURIComponent(eventId)}/bookings`);
  return response.data;
}

export async function fetchOrganizerBookings(): Promise<OrganizerBookingRecord[]> {
  const response = await api<{ data: OrganizerBookingRecord[] }>('/api/bookings/organizer');
  return response.data;
}

export type PaymentConfig = {
  razorpayConfigured: boolean;
  upiConfigured: boolean;
  upiVpa?: string;
  upiPayeeName?: string;
  availableMethods: Array<'RAZORPAY' | 'UPI_DIRECT' | 'PAY_AT_VENUE'>;
};

export async function fetchPaymentConfig(): Promise<PaymentConfig> {
  const response = await api<{ data: PaymentConfig }>('/api/payments/config');
  return response.data;
}

export async function createPaymentOrder(bookingId: string): Promise<PaymentOrderResponse> {
  const response = await api<{ data: PaymentOrderResponse }>('/api/payments/orders', {
    method: 'POST',
    body: JSON.stringify({ bookingId }),
  });
  return response.data;
}

export async function verifyPayment(payload: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{ id: string; status: string }> {
  const response = await api<{ data: { id: string; status: string } }>('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data;
}
