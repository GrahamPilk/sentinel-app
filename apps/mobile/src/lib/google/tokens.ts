import { exchangeCodeAsync, refreshAsync, revokeAsync } from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';

import {
  googleClientId,
  googleDiscovery,
  googleRedirectUri,
  needsRefresh,
  type GoogleTokens,
} from './oauth';

/**
 * One Google grant kept in the iOS keychain under its own key, so Calendar and Health can be
 * connected and disconnected separately.
 */
export function googleGrant(key: string, label: string) {
  async function read(): Promise<GoogleTokens | null> {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as GoogleTokens) : null;
  }

  async function save(tokens: GoogleTokens) {
    await SecureStore.setItemAsync(key, JSON.stringify(tokens));
  }

  return {
    isConnected: async () => (await read()) !== null,

    /** Finishes the sign-in: trades the one-time code (with its PKCE verifier) for tokens. */
    complete: async (code: string, codeVerifier: string) => {
      const result = await exchangeCodeAsync(
        {
          clientId: googleClientId,
          code,
          redirectUri: googleRedirectUri(googleClientId),
          extraParams: { code_verifier: codeVerifier },
        },
        googleDiscovery,
      );
      await save({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken ?? null,
        expiresAt: Date.now() + (result.expiresIn ?? 3600) * 1000,
      });
    },

    disconnect: async () => {
      const tokens = await read();
      await SecureStore.deleteItemAsync(key);
      if (!tokens) return;
      try {
        await revokeAsync(
          { token: tokens.refreshToken ?? tokens.accessToken, clientId: googleClientId },
          googleDiscovery,
        );
      } catch {
        // Already gone on Google's side; the local copy is deleted either way.
      }
    },

    accessToken: async (): Promise<string> => {
      const tokens = await read();
      if (!tokens) throw new Error(`${label} is not connected.`);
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
      await save(next);
      return next.accessToken;
    },
  };
}

export type GoogleGrant = ReturnType<typeof googleGrant>;
