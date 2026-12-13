export type BookableEvent = { startsAt: Date; seatsAvailable: number };
export type CancellableBooking = { status: 'CONFIRMED' | 'CANCELLED'; startsAt: Date };

export class BookingPolicyError extends Error {}

export function assertTicketQuantity(tickets: number, seatsAvailable: number): void {
  if (!Number.isInteger(tickets) || tickets < 1 || tickets > seatsAvailable) {
    throw new BookingPolicyError('Tickets must be a whole number between 1 and the available seats');
  }
}

export function assertBookable(event: BookableEvent, tickets: number, now: Date): void {
  if (event.startsAt <= now) throw new BookingPolicyError('This event has already started');
  assertTicketQuantity(tickets, event.seatsAvailable);
}

export function assertCancellable(booking: CancellableBooking, now: Date): void {
  if (booking.status === 'CANCELLED') throw new BookingPolicyError('This booking has already been cancelled');
  if (booking.startsAt <= now) throw new BookingPolicyError('Bookings cannot be cancelled after an event starts');
}
