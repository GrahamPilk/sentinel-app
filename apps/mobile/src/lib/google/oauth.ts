/** Google OAuth on the phone, shared by every feature that reads a Google API. */
export const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

/** Public by design: an iOS OAuth client has no secret. Empty when this build has none. */
export const googleClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

/**
 * An iOS OAuth client id looks like 123-abc.apps.googleusercontent.com; Google sends the user
 * back to the reversed id as a URL scheme.
 */
export function googleRedirectUri(clientId: string): string {
  const reversed = clientId.split('.').reverse().join('.');
  return `${reversed}:/oauthredirect`;
}

export type GoogleTokens = { accessToken: string; refreshToken: string | null; expiresAt: number };

/** Refresh a minute early so a request never goes out with a token about to expire. */
export function needsRefresh(tokens: GoogleTokens, now = Date.now()): boolean {
  return tokens.expiresAt - 60_000 <= now;
}

type HintUser = {
  email?: string | null;
  app_metadata?: { provider?: string; providers?: unknown };
} | null;

/**
 * The Google account to suggest when linking a Google service: the one you signed in to
 * Sentinel with. Google pre-selects it (you still approve the scope once; Google can't share
 * calendar access without that tap). Null when you didn't sign in with Google.
 */
export function googleLoginHint(user: HintUser | undefined): string | null {
  const email = user?.email?.trim();
  if (!email) return null;
  const meta = user?.app_metadata;
  const providers = Array.isArray(meta?.providers) ? (meta.providers as unknown[]) : [];
  const viaGoogle = meta?.provider === 'google' || providers.includes('google');
  const gmail = /@(gmail|googlemail)\.com$/i.test(email);
  return viaGoogle || gmail ? email : null;
}
