import { api } from './api';
import type { EventStatus, EventSummary } from './events';

export type AdminOverview = {
  totalUsers: number;
  totalEvents: number;
  totalBookings: number;
  totalRevenueInr: string;
  pendingRefunds: number;
  monthlyRevenue: { label: string; revenueInr: number }[];
};

export type AdminUser = {
  id: string;
  email: string;
  displayName: string;
  role: 'CUSTOMER' | 'ADMIN';
  createdAt: string;
};

export type AdminEvent = EventSummary & {
  eventCode: string;
  status: EventStatus;
  owner: { id: string; email: string; displayName: string };
};

export type AdminBooking = {
  id: string;
  tickets: number;
  totalPriceInr: string;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  user: { id: string; email: string; displayName: string };
  event: EventSummary;
};

export type AdminPayment = {
  id: string;
  bookingId: string;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  amountInr: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  booking: {
    id: string;
    user: { id: string; email: string; displayName: string };
    event: { id: string; name: string; startsAt: string };
  };
};

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const response = await api<{ data: AdminOverview }>('/api/admin/overview');
  return response.data;
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const response = await api<{ data: AdminUser[] }>('/api/admin/users');
  return response.data;
}

export async function updateAdminUserRole(id: string, role: 'CUSTOMER' | 'ADMIN'): Promise<AdminUser> {
  const response = await api<{ data: AdminUser }>(`/api/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
  return response.data;
}

export async function fetchAdminEvents(): Promise<AdminEvent[]> {
  const response = await api<{ data: AdminEvent[] }>('/api/admin/events');
  return response.data;
}

export async function updateAdminEventStatus(id: string, status: EventStatus): Promise<AdminEvent> {
  const response = await api<{ data: AdminEvent }>(`/api/admin/events/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return response.data;
}

export async function fetchAdminBookings(): Promise<AdminBooking[]> {
  const response = await api<{ data: AdminBooking[] }>('/api/admin/bookings');
  return response.data;
}

export async function fetchAdminPayments(): Promise<AdminPayment[]> {
  const response = await api<{ data: AdminPayment[] }>('/api/admin/payments');
  return response.data;
}
