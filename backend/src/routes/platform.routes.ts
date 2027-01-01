import { Hono } from 'hono';
import { PLATFORM_LIST } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { ok } from '../utils/response.js';

export const platformRoutes = new Hono<{ Bindings: Env }>();

platformRoutes.get('/', (c) => {
  return ok(c, {
    platforms: PLATFORM_LIST,
  });
});
