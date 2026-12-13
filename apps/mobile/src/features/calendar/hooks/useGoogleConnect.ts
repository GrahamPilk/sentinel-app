import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ResponseType, useAuthRequest } from 'expo-auth-session';
import { useEffect } from 'react';

import { completeGoogleSignIn, googleClientId } from '../api/googleCalendarApi';
import { GOOGLE_CALENDAR_SCOPE, googleDiscovery, googleRedirectUri } from '../logic/google';

/**
 * Google sign-in for the calendar, done on the phone: PKCE with Sentinel's iOS client, read-only
 * scope, and the tokens stay in the iOS keychain. Needs EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and a
 * build that registers the reversed client id as a URL scheme (not Expo Go).
 */
export function useGoogleConnect() {
  const client = useQueryClient();
  const finish = useMutation({
    mutationFn: ({ code, verifier }: { code: string; verifier: string }) =>
      completeGoogleSignIn(code, verifier),
    onSuccess: () => client.invalidateQueries({ queryKey: ['calendar'] }),
  });
  const { mutate } = finish;
  const [request, response, prompt] = useAuthRequest(
    {
      clientId: googleClientId || 'unset',
      scopes: [GOOGLE_CALENDAR_SCOPE],
      redirectUri: googleRedirectUri(googleClientId || 'unset'),
      responseType: ResponseType.Code,
      usePKCE: true,
      extraParams: { access_type: 'offline', prompt: 'consent' },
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
    ready: request !== null,
    busy: finish.isPending,
    error,
    connect: () => {
      finish.reset();
      void prompt();
    },
  };
}
