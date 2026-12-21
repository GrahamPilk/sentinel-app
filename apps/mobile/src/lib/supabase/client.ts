import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { secureSessionStorage } from './secureStorage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly in development instead of sending requests nowhere.
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Copy apps/mobile/.env.example to apps/mobile/.env.local and fill them in.',
  );
}

/**
 * The one Supabase client: the shared Sentinel account project (Sentinel_main). Sentinel owns
 * `public` (accounts, plans, devices, Nyx sync); each product keeps its own schema (`lift`,
 * `peppers`), which features reach with `supabase.schema(...)`. Only the anon key is bundled,
 * and row level security limits every read to the signed-in user's own rows.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // The session (refresh token included) lives in the iOS keychain, not a plain file.
    storage: secureSessionStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Google sign-in returns a one-time code to the redirect URL rather than tokens.
    flowType: 'pkce',
  },
});

// Only refresh tokens in the foreground: background refresh wastes battery and races on resume.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
