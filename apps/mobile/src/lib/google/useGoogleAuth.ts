import { useMutation } from '@tanstack/react-query';
import { ResponseType, useAuthRequest } from 'expo-auth-session';
import { useEffect } from 'react';

import { useSession } from '@/lib/auth';

import { googleClientId, googleDiscovery, googleLoginHint, googleRedirectUri } from './oauth';
import type { GoogleGrant } from './tokens';

/**
 * Google sign-in done on the phone: PKCE with Sentinel's iOS client, only the scopes asked for,
 * tokens in the iOS keychain. Needs EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and a build that registers
 * the reversed client id as a URL scheme (not Expo Go).
 */
export function useGoogleAuth(grant: GoogleGrant, scopes: string[], onConnected: () => void) {
  const finish = useMutation({
    mutationFn: ({ code, verifier }: { code: string; verifier: string }) =>
      grant.complete(code, verifier),
    onSuccess: onConnected,
  });
  const { mutate } = finish;
  // Go straight to the Google account you signed in to Sentinel with.
  const hint = googleLoginHint(useSession().session?.user);
  const [request, response, prompt] = useAuthRequest(
    {
      clientId: googleClientId || 'unset',
      scopes,
      redirectUri: googleRedirectUri(googleClientId || 'unset'),
      responseType: ResponseType.Code,
      usePKCE: true,
      extraParams: {
        access_type: 'offline',
        prompt: 'consent',
        ...(hint ? { login_hint: hint } : {}),
      },
    },
    googleDiscovery,
  );

  useEffect(() => {
    if (response?.type !== 'success' || !request?.codeVerifier) return;
    const code = response.params.code;
    if (code) mutate({ code, verifier: request.codeVerifier });
  }, [response, request, mutate]);

  const error =
    response?.type === 'error'
      ? (response.error?.message ?? 'Google said no.')
      : finish.error
        ? finish.error.message
        : null;

  return {
    configured: googleClientId !== '',
    /** The account Google will open with, if we know it. */
    account: hint,
    ready: request !== null,
    busy: finish.isPending,
    error,
    connect: () => {
      finish.reset();
      void prompt();
    },
  };
}
