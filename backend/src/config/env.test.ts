import { loadEnv } from './env.js';

const validEnvironment = {
  DATABASE_URL: 'postgresql://event_booking_system:development-password@localhost:5432/event_booking_system',
  JWT_SECRET: 'a-secure-development-secret-with-more-than-32-characters',
};

describe('loadEnv', () => {
  it('coerces the port and applies safe defaults', () => {
    expect(loadEnv({ ...validEnvironment, PORT: '4100' })).toMatchObject({
      NODE_ENV: 'development',
      PORT: 4100,
      FRONTEND_ORIGIN: 'http://localhost:5173',
    });
  });

  it('rejects incomplete configuration before the server starts', () => {
    expect(() => loadEnv({ ...validEnvironment, JWT_SECRET: 'too-short' })).toThrow(/JWT_SECRET/);
  });
});
