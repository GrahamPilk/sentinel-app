import { FunctionsHttpError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

export async function fetchDisplayName(userId: string): Promise<string> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data?.display_name as string | undefined) ?? '';
}

export async function signOut(): Promise<void> {
  // Stop this phone getting the account's agent approval pushes. Best effort: the table may
  // not exist yet, and the row also goes when the account is deleted.
  await supabase
    .from('push_tokens')
    .delete()
    .not('token', 'is', null)
    .then(
      () => undefined,
      () => undefined,
    );
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/** Plain words for the delete function's error codes. */
export function deleteErrorMessage(code: string | undefined): string {
  switch (code) {
    case 'active_subscription':
      return 'Cancel your paid plan first (Sentinel Code > Account > Manage plan), then delete your account.';
    case 'unauthorized':
      return 'Your sign-in expired. Sign in again, then try once more.';
    default:
      return "Couldn't delete your account. Try again, or email support.";
  }
}

/**
 * Deletes the whole Sentinel Account and everything every product stored under it. App Store
 * rules need this in the app. It uses the shared delete function in Sentinel_main (deployed from
 * the Talos repo as `lift-delete-account`, scope "account"), which refuses while a paid plan is
 * active so nobody keeps being billed for a deleted account. See docs/adr/0002.
 */
export async function deleteAccount(): Promise<void> {
  const { error } = await supabase.functions.invoke('lift-delete-account', {
    body: { confirm: 'DELETE', scope: 'account' },
  });
  if (!error) {
    await supabase.auth.signOut({ scope: 'local' });
    return;
  }
  let code: string | undefined;
  if (error instanceof FunctionsHttpError) {
    const body = (await (error.context as Response).json().catch(() => null)) as {
      error?: string;
    } | null;
    code = body?.error;
  }
  throw new Error(deleteErrorMessage(code));
}
