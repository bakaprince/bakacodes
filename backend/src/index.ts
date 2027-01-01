import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types/env.js';
import { platformRoutes } from './routes/platform.routes.js';
import { profileRoutes } from './routes/profile.routes.js';
import { problemRoutes } from './routes/problem.routes.js';
import { intelligenceRoutes } from './routes/intelligence.routes.js';
import { fail, ok } from './utils/response.js';
import { getWriteAccessMode } from './middleware/write-guard.js';

const app = new Hono<{ Bindings: Env }>();

const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://bakacodes.pages.dev',
  'https://bakacodes.bakaprince-dev.workers.dev',
]);

app.use(
  '/api/*',
  cors({
    origin: (origin) => {
      if (!origin) return 'https://bakacodes.bakaprince-dev.workers.dev';
      if (ALLOWED_ORIGINS.has(origin)) return origin;
      if (/^https:\/\/[a-z0-9-]+\.bakacodes\.pages\.dev$/.test(origin)) {
        return origin;
      }
      return '';
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

app.onError((err, c) => {
  console.error('Unhandled API error:', err.message);
  return fail(c, 'INTERNAL_ERROR', 'An unexpected server error occurred.', 500);
});

app.notFound((c) => {
  return fail(c, 'NOT_FOUND', 'The requested API endpoint does not exist.', 404);
});

app.get('/api/v1/health', (c) => {
  return ok(c, {
    status: 'healthy',
    service: 'bakacodes-api',
    version: '0.1.0',
    writeAccessMode: getWriteAccessMode(c.env),
  });
});

app.route('/api/v1/platforms', platformRoutes);
app.route('/api/v1/profiles', profileRoutes);
app.route('/api/v1/problems', problemRoutes);
app.route('/api/v1', intelligenceRoutes);

export default app;
