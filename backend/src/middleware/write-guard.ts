import type { Context, Next } from 'hono';
import type { Env } from '../types/env.js';
import { fail } from '../utils/response.js';

export type WriteAccessMode = 'open' | 'token' | 'restricted';

export function getWriteAccessMode(env: Env): WriteAccessMode {
  if (env.WRITE_ACCESS_TOKEN && env.WRITE_ACCESS_TOKEN.trim().length > 0) {
    return 'token';
  }
  if (env.ENVIRONMENT === 'production') {
    return 'restricted';
  }
  return 'open';
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function requireWriteAccess(c: Context<{ Bindings: Env }>, next: Next) {
  const mode = getWriteAccessMode(c.env);

  if (mode === 'open') {
    await next();
    return;
  }

  if (mode === 'restricted') {
    return fail(
      c,
      'WRITE_ACCESS_RESTRICTED',
      'Profile write operations are restricted in this public preview until user authentication is enabled.',
      403
    );
  }

  const authHeader = c.req.header('Authorization') ?? '';
  const prefix = 'Bearer ';
  if (!authHeader.startsWith(prefix)) {
    return fail(
      c,
      'UNAUTHORIZED',
      'A valid write access token is required for profile modifications.',
      401
    );
  }

  const provided = authHeader.slice(prefix.length).trim();
  const expected = c.env.WRITE_ACCESS_TOKEN!.trim();

  if (!constantTimeEqual(provided, expected)) {
    return fail(c, 'FORBIDDEN', 'Invalid write access token.', 403);
  }

  await next();
}
