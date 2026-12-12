import { loadEnv } from './env.js';

const validEnvironment = {
  DATABASE_URL: 'postgresql://eventbookings:eventbookings@localhost:5432/eventbookings',
  JWT_SECRET: 'a-secure-development-secret-with-more-than-32-characters',
};

describe('loadEnv', () => {
  it('coerces the port and applies safe defaults', () => {
    expect(loadEnv({ ...validEnvironment, PORT: '4100' })).toMatchObject({
      NODE_ENV: 'development',
      PORT: 4100,
    });
  });

  it('rejects incomplete configuration before the server starts', () => {
    expect(() => loadEnv({ ...validEnvironment, JWT_SECRET: 'too-short' })).toThrow(/JWT_SECRET/);
  });
});
