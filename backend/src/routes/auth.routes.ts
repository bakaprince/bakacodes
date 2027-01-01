import { Hono } from 'hono';
import {
  CompleteProfileSchema,
  GoogleExchangeSchema,
  UpdatePreferencesSchema,
} from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { AuthRepository } from '../database/repositories/auth.repository.js';
import {
  computePkceChallenge,
  generateRandomUrlSafe,
} from '../modules/auth/crypto.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';
import { fail, ok } from '../utils/response.js';

export const authRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

const ALLOWED_REDIRECT_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://bakacodes.pages.dev',
  'https://bakacodes.bakaprince-dev.workers.dev',
]);

function resolveSafeRedirectOrigin(requestedOrigin: string | undefined, requestUrl: string): string {
  if (requestedOrigin) {
    try {
      const parsed = new URL(requestedOrigin);
      const origin = parsed.origin;
      if (
        ALLOWED_REDIRECT_ORIGINS.has(origin) ||
        /^https:\/\/[a-z0-9-]+\.bakacodes\.pages\.dev$/.test(origin)
      ) {
        return origin;
      }
    } catch {
      // Fall through to default origin
    }
  }

  const reqOrigin = new URL(requestUrl).origin;
  if (reqOrigin.includes('127.0.0.1') || reqOrigin.includes('localhost')) {
    return 'http://localhost:5173';
  }
  return 'https://bakacodes.bakaprince-dev.workers.dev';
}

function redirectWithError(
  origin: string,
  message: string,
  isPopup = false
): Response {
  const target = new URL('/', origin);
  target.searchParams.set('auth_error', message);
  if (isPopup) {
    target.searchParams.set('oauth_popup', '1');
  }
  return Response.redirect(target.toString(), 302);
}

authRoutes.get('/google/start', async (c) => {
  const redirectOrigin = resolveSafeRedirectOrigin(
    c.req.query('origin'),
    c.req.url
  );
  const isPopup = c.req.query('mode') === 'popup';

  const clientId = c.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = c.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectWithError(
      redirectOrigin,
      'Google sign-in is temporarily unavailable. Please try again shortly.',
      isPopup
    );
  }

  const state = `${generateRandomUrlSafe(24)}.${isPopup ? 'popup' : 'page'}`;
  const codeVerifier = generateRandomUrlSafe(32);
  const codeChallenge = await computePkceChallenge(codeVerifier);

  const repo = new AuthRepository(c.env.DB);
  await repo.saveOAuthState(state, codeVerifier, redirectOrigin);

  const callbackUrl = new URL(
    '/api/v1/auth/google/callback',
    new URL(c.req.url).origin
  ).toString();

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', clientId);
  googleAuthUrl.searchParams.set('redirect_uri', callbackUrl);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', 'openid email profile');
  googleAuthUrl.searchParams.set('state', state);
  googleAuthUrl.searchParams.set('code_challenge', codeChallenge);
  googleAuthUrl.searchParams.set('code_challenge_method', 'S256');
  googleAuthUrl.searchParams.set('prompt', 'select_account');

  return c.redirect(googleAuthUrl.toString(), 302);
});

authRoutes.get('/google/callback', async (c) => {
  const fallbackOrigin = resolveSafeRedirectOrigin(undefined, c.req.url);
  const oauthError = c.req.query('error');
  const code = c.req.query('code');
  const state = c.req.query('state');
  const isPopup = Boolean(state?.endsWith('.popup'));

  if (oauthError) {
    return redirectWithError(
      fallbackOrigin,
      oauthError === 'access_denied'
        ? 'Google sign-in was cancelled.'
        : `Google sign-in failed (${oauthError}).`,
      isPopup
    );
  }

  if (!code || !state) {
    return redirectWithError(
      fallbackOrigin,
      'Could not complete Google sign-in. Please try again.',
      isPopup
    );
  }

  const repo = new AuthRepository(c.env.DB);
  const savedState = await repo.consumeOAuthState(state);
  if (!savedState) {
    return redirectWithError(
      fallbackOrigin,
      'Sign-in session expired. Please try again.',
      isPopup
    );
  }

  const clientId = c.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = c.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectWithError(
      savedState.redirect_origin,
      'Google sign-in is temporarily unavailable. Please try again shortly.',
      isPopup
    );
  }

  const callbackUrl = new URL(
    '/api/v1/auth/google/callback',
    new URL(c.req.url).origin
  ).toString();

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: savedState.code_verifier,
      grant_type: 'authorization_code',
      redirect_uri: callbackUrl,
    }),
  });

  if (!tokenRes.ok) {
    return redirectWithError(
      savedState.redirect_origin,
      'Could not complete Google sign-in. Please try again.',
      isPopup
    );
  }

  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    return redirectWithError(
      savedState.redirect_origin,
      'Could not complete Google sign-in. Please try again.',
      isPopup
    );
  }

  const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });

  if (!userInfoRes.ok) {
    return redirectWithError(
      savedState.redirect_origin,
      'Could not load your Google account details. Please try again.',
      isPopup
    );
  }

  const profile = (await userInfoRes.json()) as {
    sub?: string;
    email?: string;
    name?: string;
    given_name?: string;
    family_name?: string;
    picture?: string;
  };

  if (!profile.sub) {
    return redirectWithError(
      savedState.redirect_origin,
      'Could not verify your Google account. Please try again.',
      isPopup
    );
  }

  const { user, isNewUser } = await repo.upsertGoogleUser({
    googleSub: profile.sub,
    email: profile.email ?? null,
    name: profile.name ?? null,
    firstName: profile.given_name ?? null,
    lastName: profile.family_name ?? null,
    avatarUrl: profile.picture ?? null,
  });

  const ticket = generateRandomUrlSafe(32);
  await repo.createOAuthTicket(ticket, user.id, isNewUser);

  const target = new URL('/', savedState.redirect_origin);
  target.searchParams.set('oauth_code', ticket);
  if (isPopup) {
    target.searchParams.set('oauth_popup', '1');
  }
  return c.redirect(target.toString(), 302);
});

authRoutes.post('/google/exchange', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = GoogleExchangeSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid OAuth exchange code.',
      400
    );
  }

  const repo = new AuthRepository(c.env.DB);
  const ticket = await repo.consumeOAuthTicket(parsed.data.code);
  if (!ticket) {
    return fail(
      c,
      'INVALID_OAUTH_CODE',
      'Sign-in ticket expired or was already used. Please sign in again.',
      401
    );
  }

  const user = await repo.findUserById(ticket.userId);
  if (!user) {
    return fail(c, 'USER_NOT_FOUND', 'User account could not be found.', 404);
  }

  const token = await repo.createSession(user.id);
  const preferences = await repo.getPreferences(user.id);

  return ok(c, {
    user,
    token,
    preferences,
    isNewUser: ticket.isNewUser,
  });
});

authRoutes.post('/logout', async (c) => {
  const authHeader = c.req.header('Authorization') ?? '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const repo = new AuthRepository(c.env.DB);
      await repo.deleteSessionByToken(token);
    }
  }
  return ok(c, { loggedOut: true });
});

authRoutes.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const preferences = await repo.getPreferences(user.id);
  return ok(c, { user, preferences });
});

authRoutes.get('/username-available', requireAuth, async (c) => {
  const raw = (c.req.query('username') ?? '').trim();
  if (raw.length < 3 || raw.length > 32 || !/^[a-zA-Z0-9._-]+$/.test(raw)) {
    return ok(c, { available: false, reason: 'INVALID_FORMAT' });
  }
  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const available = await repo.isUsernameAvailable(raw, user.id);
  return ok(c, { available });
});

authRoutes.patch('/profile', requireAuth, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = CompleteProfileSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid profile details.',
      400
    );
  }

  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);

  const available = await repo.isUsernameAvailable(parsed.data.username, user.id);
  if (!available) {
    return fail(
      c,
      'USERNAME_TAKEN',
      `Username "@${parsed.data.username}" is already taken. Please choose another.`,
      409
    );
  }

  const updatedUser = await repo.updateUserProfile(user.id, parsed.data);
  if (!updatedUser) {
    return fail(c, 'USER_NOT_FOUND', 'User account could not be found.', 404);
  }

  return ok(c, { user: updatedUser });
});

authRoutes.post('/onboarding-complete', requireAuth, async (c) => {
  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const updatedUser = await repo.completeOnboarding(user.id);
  if (!updatedUser) {
    return fail(
      c,
      'ONBOARDING_INCOMPLETE',
      'Please complete your profile and connect at least one coding platform.',
      400
    );
  }
  return ok(c, { user: updatedUser });
});

authRoutes.delete('/account', requireAuth, async (c) => {
  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  await repo.deleteUserAccount(user.id);
  return ok(c, { deleted: true });
});

authRoutes.patch('/preferences', requireAuth, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = UpdatePreferencesSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid preferences payload.',
      400
    );
  }

  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const preferences = await repo.updatePreferences(user.id, parsed.data);
  return ok(c, { preferences });
});
