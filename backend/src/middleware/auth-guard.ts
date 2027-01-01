import type { Context, Next } from 'hono';
import type { AuthUser } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { AuthRepository } from '../database/repositories/auth.repository.js';
import { fail } from '../utils/response.js';

export type AppVariables = {
  user: AuthUser;
};

export type AppContext = Context<{ Bindings: Env; Variables: AppVariables }>;

export async function requireAuth(c: AppContext, next: Next) {
  const authHeader = c.req.header('Authorization') ?? '';
  const prefix = 'Bearer ';
  if (!authHeader.startsWith(prefix)) {
    return fail(c, 'UNAUTHORIZED', 'Authentication is required.', 401);
  }

  const token = authHeader.slice(prefix.length).trim();
  if (!token) {
    return fail(c, 'UNAUTHORIZED', 'Authentication token is missing.', 401);
  }

  const authRepo = new AuthRepository(c.env.DB);
  const user = await authRepo.findUserBySessionToken(token);
  if (!user) {
    return fail(c, 'UNAUTHORIZED', 'Session is invalid or expired.', 401);
  }

  c.set('user', user);
  await next();
}
