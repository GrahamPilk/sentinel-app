import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json plus one thing it can't hold: Google sends Calendar sign-ins back to the reversed iOS
 * client id, so that id becomes a second URL scheme when EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is set.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const clientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const base = config.scheme ?? 'sentinel';
  const schemes = Array.isArray(base) ? base : [base];
  const google = clientId ? clientId.split('.').reverse().join('.') : null;
  return {
    ...config,
    name: config.name ?? 'Sentinel',
    slug: config.slug ?? 'sentinel',
    scheme: google ? [...schemes, google] : base,
  } as ExpoConfig;
};
