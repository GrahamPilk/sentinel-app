import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

/*
 * Supabase's session storage, kept in the iOS keychain instead of AsyncStorage (which is a plain
 * file). The keychain caps each item near 2 KB and a session can be bigger, so values are split
 * into numbered chunks with a count stored under the key itself. Sessions that an older build
 * saved in AsyncStorage move over on first read and are then deleted there.
 */

const CHUNK = 1800;
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

/** Keychain keys allow letters, digits, ".", "-" and "_" only. */
export function keychainKey(key: string): string {
  return key.replace(/[^A-Za-z0-9._-]/g, '_');
}

export function splitChunks(value: string, size = CHUNK): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < value.length; i += size) chunks.push(value.slice(i, i + size));
  return chunks.length ? chunks : [''];
}

async function readKeychain(key: string): Promise<string | null> {
  const base = keychainKey(key);
  const head = await SecureStore.getItemAsync(base, options);
  if (head === null) return null;
  const count = Number(head);
  if (!Number.isInteger(count) || count < 1) return null;
  const parts = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${base}.${i}`, options)),
  );
  if (parts.some((p) => p === null)) return null;
  return parts.join('');
}

async function removeKeychain(key: string): Promise<void> {
  const base = keychainKey(key);
  const head = await SecureStore.getItemAsync(base, options);
  const count = Number(head);
  await SecureStore.deleteItemAsync(base, options);
  if (Number.isInteger(count)) {
    await Promise.all(
      Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(`${base}.${i}`, options)),
    );
  }
}

async function writeKeychain(key: string, value: string): Promise<void> {
  await removeKeychain(key);
  const base = keychainKey(key);
  const chunks = splitChunks(value);
  await Promise.all(
    chunks.map((chunk, i) => SecureStore.setItemAsync(`${base}.${i}`, chunk, options)),
  );
  // Written last, so a half-written value never reads back as whole.
  await SecureStore.setItemAsync(base, String(chunks.length), options);
}

export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    const stored = await readKeychain(key);
    if (stored !== null) return stored;
    const legacy = await AsyncStorage.getItem(key);
    if (legacy === null) return null;
    await writeKeychain(key, legacy);
    await AsyncStorage.removeItem(key);
    return legacy;
  },
  setItem: (key: string, value: string) => writeKeychain(key, value),
  async removeItem(key: string): Promise<void> {
    await removeKeychain(key);
    await AsyncStorage.removeItem(key);
  },
};
