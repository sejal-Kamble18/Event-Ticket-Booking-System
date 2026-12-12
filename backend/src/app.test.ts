import request from 'supertest';

import { createApp } from './app.js';

describe('GET /health', () => {
  it('returns a non-sensitive readiness response', async () => {
    const response = await request(createApp()).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});

describe('unknown routes', () => {
  it('returns a consistent not-found error', async () => {
    const response = await request(createApp()).get('/not-a-route');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });
});
