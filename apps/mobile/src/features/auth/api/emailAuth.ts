import { supabase } from '@/lib/supabase';

export type EmailCredentials = { email: string; password: string };

/** Email and password, mainly so App Review has a demo login. Same Sentinel Account as desktop. */
export async function signInWithEmail({ email, password }: EmailCredentials): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

/** Returns true when the account still needs its email confirmed before it can sign in. */
export async function signUpWithEmail({ email, password }: EmailCredentials): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) throw error;
  return data.session === null;
}
