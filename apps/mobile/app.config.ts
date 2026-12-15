import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json holds the static config. This file stops a cloud build that is missing the variables
// the app cannot start without, and adds Google's sign-in URL scheme for Calendar.

// EXPO_PUBLIC_ values are baked into the bundle at build time and .env.local never leaves the dev
// machine, so a build whose EAS environment lacks the Supabase pair opens and closes at once.
// Store builds also need the privacy policy link that App Review checks.
const requiredByProfile: Record<string, readonly string[]> = {
  preview: ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'],
  production: [
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    'EXPO_PUBLIC_PRIVACY_URL',
  ],
};

/** The required variables that are empty for this build profile. */
export function missingBuildEnv(
  profile: string | undefined,
  env: Record<string, string | undefined>,
): string[] {
  const required = (profile && requiredByProfile[profile]) || [];
  return required.filter((name) => !env[name]?.trim());
}

/** Fails an EAS cloud build early, naming what is missing. Local commands are never stopped. */
export function assertBuildEnv(env: Record<string, string | undefined>): void {
  if (env.EAS_BUILD !== 'true') return;
  const profile = env.EAS_BUILD_PROFILE;
  const missing = missingBuildEnv(profile, env);
  if (missing.length > 0) {
    throw new Error(
      `The "${profile}" EAS environment is missing ${missing.join(', ')}. ` +
        'Add them in the Expo dashboard (Project > Environment variables) or with ' +
        `\`npx eas-cli@latest env:create --environment ${profile}\`, then build again.`,
    );
  }
}

/**
 * Google sends Calendar sign-ins back to the reversed iOS client id, so that id becomes a second
 * URL scheme when EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is set.
 */
export function withGoogleScheme(
  scheme: ExpoConfig['scheme'],
  clientId: string | undefined,
): ExpoConfig['scheme'] {
  const base = scheme ?? 'sentinel';
  if (!clientId?.trim()) return base;
  const google = clientId.trim().split('.').reverse().join('.');
  return [...(Array.isArray(base) ? base : [base]), google];
}

export default ({ config }: ConfigContext): ExpoConfig => {
  assertBuildEnv(process.env);
  return {
    ...config,
    name: config.name ?? 'Sentinel',
    slug: config.slug ?? 'sentinel',
    scheme: withGoogleScheme(config.scheme, process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID),
  };
};
