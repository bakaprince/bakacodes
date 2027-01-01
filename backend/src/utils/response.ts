import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ApiError, ApiSuccess } from '@bakacodes/shared';

export function ok<T>(
  c: Context,
  data: T,
  status: ContentfulStatusCode = 200,
  extraMeta?: Record<string, unknown>
) {
  const payload: ApiSuccess<T> = {
    success: true,
    data,
    error: null,
    meta: {
      timestamp: new Date().toISOString(),
      ...extraMeta,
    },
  };
  return c.json(payload, status);
}

export function fail(
  c: Context,
  code: string,
  message: string,
  status: ContentfulStatusCode = 400
) {
  const payload: ApiError = {
    success: false,
    data: null,
    error: {
      code,
      message,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };
  return c.json(payload, status);
}
