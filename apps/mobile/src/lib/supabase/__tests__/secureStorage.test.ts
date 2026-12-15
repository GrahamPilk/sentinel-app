import AsyncStorage from '@react-native-async-storage/async-storage';

import { keychainKey, secureSessionStorage, splitChunks } from '../secureStorage';

const mockKeychain = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'after-first-unlock-this-device-only',
  getItemAsync: async (k: string) => mockKeychain.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => void mockKeychain.set(k, v),
  deleteItemAsync: async (k: string) => void mockKeychain.delete(k),
}));

beforeEach(async () => {
  mockKeychain.clear();
  await AsyncStorage.clear();
});

describe('secureSessionStorage', () => {
  it('round-trips a session bigger than one keychain item', async () => {
    const session = JSON.stringify({ access_token: 'a'.repeat(5000), refresh_token: 'r' });
    await secureSessionStorage.setItem('sb-ref-auth-token', session);
    expect(await secureSessionStorage.getItem('sb-ref-auth-token')).toBe(session);
    expect([...mockKeychain.values()].every((v) => v.length <= 1800)).toBe(true);
  });

  it('moves a session an older build left in AsyncStorage into the keychain', async () => {
    await AsyncStorage.setItem('sb-ref-auth-token', '{"old":true}');
    expect(await secureSessionStorage.getItem('sb-ref-auth-token')).toBe('{"old":true}');
    expect(await AsyncStorage.getItem('sb-ref-auth-token')).toBeNull();
    expect(mockKeychain.size).toBeGreaterThan(0);
  });

  it('removes every chunk on sign-out', async () => {
    await secureSessionStorage.setItem('k', 'x'.repeat(4000));
    await secureSessionStorage.removeItem('k');
    expect(mockKeychain.size).toBe(0);
    expect(await secureSessionStorage.getItem('k')).toBeNull();
  });

  it('shrinks cleanly when a new session is shorter', async () => {
    await secureSessionStorage.setItem('k', 'x'.repeat(4000));
    await secureSessionStorage.setItem('k', 'short');
    expect(await secureSessionStorage.getItem('k')).toBe('short');
    expect(mockKeychain.size).toBe(2);
  });

  it('keeps keys keychain-safe and splits evenly', () => {
    expect(keychainKey('sb-ref-auth-token:code verifier')).toBe('sb-ref-auth-token_code_verifier');
    expect(splitChunks('abcde', 2)).toEqual(['ab', 'cd', 'e']);
  });
});
