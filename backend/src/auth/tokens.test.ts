import { describe, expect, it } from 'vitest';

import { issueToken, verifyToken } from './tokens.js';

const secret = 'a-test-secret-that-is-longer-than-thirty-two-characters';

describe('JWT tokens', () => {
  it('round trips validated claims', () => {
    const token = issueToken({ sub: 'user-1', role: 'CUSTOMER' }, secret);
    expect(verifyToken(token, secret)).toEqual({ sub: 'user-1', role: 'CUSTOMER' });
  });

  it('rejects a token with the wrong signing secret', () => {
    const token = issueToken({ sub: 'user-1', role: 'CUSTOMER' }, secret);
    expect(() => verifyToken(token, 'another-valid-length-secret-that-does-not-match')).toThrow(/authentication/i);
  });
});
