import { useMutation, useQuery } from '@tanstack/react-query';

import {
  isAppleSignInAvailable,
  SignInCancelledError,
  signInWithApple,
  signInWithGoogle,
  type OAuthProvider,
} from '../api/oauth';

const signIns: Record<OAuthProvider, () => Promise<void>> = {
  google: signInWithGoogle,
  apple: signInWithApple,
};

/**
 * Signs in with Google or Apple. The session listener picks up the new session and the root
 * layout moves to the tabs, so success needs no follow-up. Cancelling resolves quietly.
 */
export function useOAuthSignIn() {
  return useMutation({
    mutationFn: async (provider: OAuthProvider) => {
      try {
        await signIns[provider]();
      } catch (error) {
        if (error instanceof SignInCancelledError) return;
        throw error;
      }
    },
  });
}

export function useAppleSignInAvailable(): boolean {
  const { data } = useQuery({
    queryKey: ['auth', 'apple-available'],
    queryFn: isAppleSignInAvailable,
    staleTime: Infinity,
  });
  return data ?? false;
}
