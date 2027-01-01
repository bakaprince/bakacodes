import { describe, expect, it } from 'vitest';
import {
  generateSessionToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../crypto.js';

describe('Auth Crypto (PBKDF2 & Session Hashing)', () => {
  it('hashes and verifies passwords with unique random salts', async () => {
    const first = await hashPassword('StrongPass123!');
    const second = await hashPassword('StrongPass123!');

    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);

    expect(await verifyPassword('StrongPass123!', first.hash, first.salt)).toBe(true);
    expect(await verifyPassword('WrongPass123!', first.hash, first.salt)).toBe(false);
  });

  it('generates distinct session tokens and deterministic SHA-256 digests', async () => {
    const t1 = generateSessionToken();
    const t2 = generateSessionToken();
    expect(t1).not.toBe(t2);
    expect(t1.length).toBe(64);

    const d1 = await hashToken(t1);
    const d1Again = await hashToken(t1);
    expect(d1).toBe(d1Again);
    expect(d1).not.toBe(t1);
  });
});
