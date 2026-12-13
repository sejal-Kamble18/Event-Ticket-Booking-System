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

describe('browser integration', () => {
  it('allows the configured frontend origin without opening CORS to every origin', async () => {
    const app = createApp({ frontendOrigin: 'http://localhost:5173' });

    const accepted = await request(app).get('/health').set('Origin', 'http://localhost:5173');
    const rejected = await request(app).get('/health').set('Origin', 'https://untrusted.example');

    expect(accepted.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(rejected.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('external discovery', () => {
  it('never substitutes external listings when no authorized provider key is configured', async () => {
    const response = await request(createApp()).get('/api/external-events');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      error: { code: 'EXTERNAL_DISCOVERY_UNAVAILABLE', message: 'External discovery is not configured' },
    });
  });
});
