import { describe, expect, it, vi } from 'vitest';

import { fetchEvents } from './events';

describe('fetchEvents', () => {
  it('returns an unavailable result when the API contract is absent', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));

    await expect(fetchEvents()).resolves.toEqual({ kind: 'unavailable' });
  });
});
