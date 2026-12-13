import { describe, expect, it } from 'vitest';

import { assertBookable, assertCancellable, assertTicketQuantity } from './booking-policy.js';

describe('booking policy', () => {
  it('accepts an integer quantity within available inventory for a future event', () => {
    expect(() => {
      assertBookable({ startsAt: new Date('2030-01-01T10:00:00.000Z'), seatsAvailable: 2 }, 2, new Date('2029-01-01T00:00:00.000Z'));
    }).not.toThrow();
  });

  it.each([0, 1.5, 3])('rejects invalid ticket quantity %s', (tickets) => {
    expect(() => assertTicketQuantity(tickets, 2)).toThrow(/tickets/i);
  });

  it('rejects booking a started event and cancelling a cancelled booking', () => {
    expect(() => assertBookable({ startsAt: new Date('2020-01-01T10:00:00.000Z'), seatsAvailable: 2 }, 1, new Date('2021-01-01T00:00:00.000Z'))).toThrow(/started/i);
    expect(() => assertCancellable({ status: 'CANCELLED', startsAt: new Date('2030-01-01T10:00:00.000Z') }, new Date('2029-01-01T00:00:00.000Z'))).toThrow(/cancelled/i);
  });
});
