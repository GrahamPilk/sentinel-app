import * as SecureStore from 'expo-secure-store';

/*
 * The person's ElevenLabs API key. It stays in this iPhone's keychain (not in iCloud or a
 * backup) and goes nowhere but ElevenLabs.
 */
const NAME = 'sentinel.elevenlabs';
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const readVoiceKey = () => SecureStore.getItemAsync(NAME, options);
export const writeVoiceKey = (key: string) => SecureStore.setItemAsync(NAME, key, options);
export const deleteVoiceKey = () => SecureStore.deleteItemAsync(NAME, options);
