import { useMutation } from '@tanstack/react-query';

import { signInWithEmail, signUpWithEmail, type EmailCredentials } from '../api/emailAuth';

export type EmailMode = 'sign-in' | 'sign-up';

/** Resolves to 'confirm-email' when a new account must confirm its address first. */
export function useEmailAuth() {
  return useMutation({
    mutationFn: async ({
      mode,
      ...credentials
    }: EmailCredentials & { mode: EmailMode }): Promise<'signed-in' | 'confirm-email'> => {
      if (mode === 'sign-in') {
        await signInWithEmail(credentials);
        return 'signed-in';
      }
      return (await signUpWithEmail(credentials)) ? 'confirm-email' : 'signed-in';
    },
  });
}
