import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/lib/supabase';

import { readOAuthCallback } from '../utils/oauthCallback';

export type OAuthProvider = 'google' | 'apple';

/** The person closed the sign-in sheet. Not an error worth showing. */
export class SignInCancelledError extends Error {
  constructor() {
    super('Sign-in was cancelled.');
    this.name = 'SignInCancelledError';
  }
}

/** Where Supabase sends the browser back to. Must match an Auth > Redirect URLs entry. */
export const OAUTH_CALLBACK_PATH = 'auth/callback';

/**
 * Google, through Supabase's hosted OAuth page in an in-app browser sheet. The account is the
 * shared Sentinel account, so a Google account already used in Sentinel Code signs in to the
 * same user here. Uses PKCE: the redirect carries a one-time code, swapped for a session.
 */
export async function signInWithGoogle(): Promise<void> {
  const redirectTo = Linking.createURL(OAUTH_CALLBACK_PATH);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) {
    throw error;
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') {
    throw new SignInCancelledError();
  }

  const callback = readOAuthCallback(result.url);
  if (callback.error) {
    throw new Error(callback.error);
  }
  if (!callback.code) {
    throw new Error('Google sign-in did not finish. Try again.');
  }
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(callback.code);
  if (exchangeError) {
    throw exchangeError;
  }
}

/**
 * Sign in with Apple, native. App Review requires it whenever another social sign-in is
 * offered. The nonce stops a stolen identity token from being replayed: Apple signs the
 * hashed nonce into the token and Supabase checks it against the raw one.
 */
export async function signInWithApple(): Promise<void> {
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);

  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    });
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') {
      throw new SignInCancelledError();
    }
    throw error;
  }
  if (!credential.identityToken) {
    throw new Error('Apple did not return a sign-in token. Try again.');
  }

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce: rawNonce,
  });
  if (error) {
    throw error;
  }
}

/** Sign in with Apple needs iOS 13+ and, in development, a build that includes the module. */
export async function isAppleSignInAvailable(): Promise<boolean> {
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}
