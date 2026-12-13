import { exchangeCodeAsync, refreshAsync, revokeAsync } from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';

import type { CalendarEvent } from '../logic/calendar';
import {
  googleDiscovery,
  googleRedirectUri,
  needsRefresh,
  parseGoogleEvents,
  visibleCalendars,
  type GoogleTokens,
} from '../logic/google';

/** Public by design: an iOS OAuth client has no secret. Empty when this build has none. */
export const googleClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

const TOKENS_KEY = 'sentinel.google.calendar';

async function readTokens(): Promise<GoogleTokens | null> {
  const raw = await SecureStore.getItemAsync(TOKENS_KEY);
  return raw ? (JSON.parse(raw) as GoogleTokens) : null;
}

async function saveTokens(tokens: GoogleTokens) {
  await SecureStore.setItemAsync(TOKENS_KEY, JSON.stringify(tokens));
}

export async function isGoogleConnected(): Promise<boolean> {
  return (await readTokens()) !== null;
}

/** Finishes the sign-in: trades the one-time code (with its PKCE verifier) for tokens. */
export async function completeGoogleSignIn(code: string, codeVerifier: string) {
  const result = await exchangeCodeAsync(
    {
      clientId: googleClientId,
      code,
      redirectUri: googleRedirectUri(googleClientId),
      extraParams: { code_verifier: codeVerifier },
    },
    googleDiscovery,
  );
  await saveTokens({
    accessToken: result.accessToken,
    refreshToken: result.refreshToken ?? null,
    expiresAt: Date.now() + (result.expiresIn ?? 3600) * 1000,
  });
}

export async function disconnectGoogle() {
  const tokens = await readTokens();
  await SecureStore.deleteItemAsync(TOKENS_KEY);
  if (tokens) {
    try {
      await revokeAsync(
        { token: tokens.refreshToken ?? tokens.accessToken, clientId: googleClientId },
        googleDiscovery,
      );
    } catch {
      // Already gone on Google's side; the local copy is deleted either way.
    }
  }
}

async function accessToken(): Promise<string> {
  const tokens = await readTokens();
  if (!tokens) throw new Error('Google Calendar is not connected.');
  if (!needsRefresh(tokens)) return tokens.accessToken;
  if (!tokens.refreshToken) throw new Error('Google sign-in expired. Connect again.');
  const fresh = await refreshAsync(
    { clientId: googleClientId, refreshToken: tokens.refreshToken },
    googleDiscovery,
  );
  const next = {
    accessToken: fresh.accessToken,
    refreshToken: fresh.refreshToken ?? tokens.refreshToken,
    expiresAt: Date.now() + (fresh.expiresIn ?? 3600) * 1000,
  };
  await saveTokens(next);
  return next.accessToken;
}

async function getJson<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Google Calendar answered ${response.status}.`);
  return (await response.json()) as T;
}

/** Events from every calendar shown in Google Calendar, read straight from Google on the phone. */
export async function fetchGoogleEvents(days: number): Promise<CalendarEvent[]> {
  const token = await accessToken();
  const base = 'https://www.googleapis.com/calendar/v3';
  const list = visibleCalendars(
    await getJson<Parameters<typeof visibleCalendars>[0]>(
      `${base}/users/me/calendarList?minAccessRole=reader`,
      token,
    ),
  );
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + days);
  const params = new URLSearchParams({
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '100',
  });
  const perCalendar = await Promise.all(
    list.map(async (calendar) =>
      parseGoogleEvents(
        await getJson<Parameters<typeof parseGoogleEvents>[0]>(
          `${base}/calendars/${encodeURIComponent(calendar.id)}/events?${params.toString()}`,
          token,
        ),
        calendar,
      ),
    ),
  );
  return perCalendar.flat();
}
