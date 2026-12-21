/* global jest */
// Test-only placeholders. The client is mocked in tests and these never reach a server.
process.env.EXPO_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock'),
);

// The real client starts token-refresh timers that keep Jest alive.
jest.mock('@/lib/supabase/client', () => {
  const { createClient } = require('@supabase/supabase-js');
  return {
    supabase: createClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL,
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } },
    ),
  };
});

jest.mock('expo-crypto', () => {
  const nodeCrypto = require('crypto');
  return { randomUUID: () => nodeCrypto.randomUUID() };
});
jest.mock('expo-web-browser', () => ({
  openAuthSessionAsync: jest.fn().mockResolvedValue({ type: 'cancel' }),
  maybeCompleteAuthSession: jest.fn(),
}));
jest.mock('expo-apple-authentication', () => ({
  isAvailableAsync: jest.fn().mockResolvedValue(false),
  signInAsync: jest.fn(),
  AppleAuthenticationButton: () => null,
  AppleAuthenticationButtonType: { SIGN_IN: 0, CONTINUE: 1, SIGN_UP: 2 },
  AppleAuthenticationButtonStyle: { WHITE: 0, WHITE_OUTLINE: 1, BLACK: 2 },
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
}));
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

// Gesture natives aren't in Jest; the library's own setup stands in. Reanimated runs in its JS
// mode through jest.resolver.js.
require('react-native-gesture-handler/jestSetup');

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
jest.mock('expo-location', () => ({
  getForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'undetermined' }),
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'denied' }),
  getLastKnownPositionAsync: jest.fn().mockResolvedValue(null),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn().mockResolvedValue([]),
  Accuracy: { Low: 2, Balanced: 3 },
}));
jest.mock('expo-calendar/legacy', () => ({
  getCalendarPermissionsAsync: jest.fn().mockResolvedValue({ status: 'undetermined' }),
  requestCalendarPermissionsAsync: jest.fn().mockResolvedValue({ status: 'denied' }),
  getCalendarsAsync: jest.fn().mockResolvedValue([]),
  getEventsAsync: jest.fn().mockResolvedValue([]),
  EntityTypes: { EVENT: 'event' },
}));
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn().mockResolvedValue(undefined),
}));
// Not in Expo Go either: the app loads it lazily and falls back to chat.
jest.mock('expo-speech-recognition', () => {
  throw new Error('native module missing');
});
