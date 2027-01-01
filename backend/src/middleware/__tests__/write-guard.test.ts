import { describe, expect, it } from 'vitest';
import { getWriteAccessMode } from '../write-guard.js';
import type { Env } from '../../types/env.js';

const dummyDb = {} as D1Database;

describe('Write Access Security Gate', () => {
  it('restricts writes in production when no token is configured', () => {
    const env: Env = { DB: dummyDb, ENVIRONMENT: 'production' };
    expect(getWriteAccessMode(env)).toBe('restricted');
  });

  it('requires token when WRITE_ACCESS_TOKEN is configured', () => {
    const env: Env = {
      DB: dummyDb,
      ENVIRONMENT: 'production',
      WRITE_ACCESS_TOKEN: 'secret-token',
    };
    expect(getWriteAccessMode(env)).toBe('token');
  });

  it('allows open writes in non-production when no token is set', () => {
    const env: Env = { DB: dummyDb, ENVIRONMENT: 'development' };
    expect(getWriteAccessMode(env)).toBe('open');
  });
});
