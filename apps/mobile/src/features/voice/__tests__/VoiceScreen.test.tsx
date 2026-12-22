import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import { renderWithProviders } from '@/lib/testing';

import { fetchVoices } from '../api/elevenLabsApi';
import { VoiceError } from '../logic/elevenLabs';
import { voiceCodeText } from '../logic/voiceCode.fixture';
import { VoiceScreen } from '../screens/VoiceScreen';
import { useVoiceStore } from '../store/voiceStore';

const KEY = 'not_a_real_key_0123456789';
const mockKeychain = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'this-device',
  getItemAsync: jest.fn(async (k: string) => mockKeychain.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockKeychain.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockKeychain.delete(k)),
}));
jest.mock('../api/elevenLabsApi', () => ({ fetchVoices: jest.fn(), fetchSpeech: jest.fn() }));

let mockScan: (r: { data: string }) => void = () => {};
const mockAllowed = jest.fn(async () => ({ granted: true }));
jest.mock('expo', () => ({
  ...jest.requireActual('expo'),
  requireOptionalNativeModule: () => ({}),
}));
jest.mock('expo-camera', () => ({
  Camera: { requestCameraPermissionsAsync: () => mockAllowed() },
  CameraView: ({ onBarcodeScanned }: { onBarcodeScanned: typeof mockScan }) => {
    mockScan = onBarcodeScanned;
    return null;
  },
}));

const code = (over: object = {}) =>
  voiceCodeText({
    k: KEY,
    v: 'madeUpVoiceAda1',
    n: 'Ada',
    m: 'eleven_v4',
    e: Date.now() + 60_000,
    ...over,
  });
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => {
  mockKeychain.clear();
  useVoiceStore.setState(useVoiceStore.getInitialState(), true);
  (fetchVoices as jest.Mock).mockReset().mockResolvedValue({
    voices: [
      { id: 'madeUpVoiceAda1', name: 'Ada', detail: 'British' },
      { id: 'madeUpVoiceBen2', name: 'Ben', detail: '' },
    ],
    more: false,
  });
});

describe('VoiceScreen', () => {
  it('saves a typed key in the keychain only, then lets you pick a voice', async () => {
    await renderWithProviders(<VoiceScreen />);
    await fireEvent.changeText(await screen.findByLabelText('ElevenLabs API key'), ` ${KEY} `);
    await press('Save key');
    await fireEvent.press(await screen.findByText('Ben'));
    expect([...mockKeychain.values()]).toEqual([KEY]);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(expect.any(String), KEY, {
      keychainAccessible: 'this-device',
    });
    expect(useVoiceStore.getState()).toMatchObject({
      on: true,
      voiceId: 'madeUpVoiceBen2',
      voiceName: 'Ben',
    });
    expect(JSON.stringify(useVoiceStore.getState())).not.toContain(KEY);
  });

  it('doesn’t keep a key ElevenLabs refuses, but keeps one it can’t be asked about', async () => {
    (fetchVoices as jest.Mock).mockRejectedValueOnce(new VoiceError('key'));
    await renderWithProviders(<VoiceScreen />);
    await fireEvent.changeText(await screen.findByLabelText('ElevenLabs API key'), KEY);
    await press('Save key');
    expect(await screen.findByText('ElevenLabs refused your key.')).toBeTruthy();
    expect(mockKeychain.size).toBe(0);

    (fetchVoices as jest.Mock).mockRejectedValue(new VoiceError('permission'));
    await press('Save key');
    expect(await screen.findByText(/You can paste a voice ID/)).toBeTruthy();
    expect(mockKeychain.size).toBe(1);
  });

  it('takes a pasted voice ID, and says when it can’t be one', async () => {
    mockKeychain.set('sentinel.elevenlabs', KEY);
    await renderWithProviders(<VoiceScreen />);
    const box = await screen.findByLabelText('Or paste a voice ID');
    await fireEvent.changeText(box, 'Ada!');
    await press('Use this voice');
    expect(screen.getByText(/doesn’t look right/)).toBeTruthy();
    expect(useVoiceStore.getState().voiceId).toBe('');
    await fireEvent.changeText(box, 'madeUpVoiceCyd3');
    await press('Use this voice');
    expect(useVoiceStore.getState()).toMatchObject({ on: true, voiceId: 'madeUpVoiceCyd3' });
  });

  it('scans the key, voice and model from Sentinel Code', async () => {
    await renderWithProviders(<VoiceScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Scan from Sentinel Code' }));
    await screen.findByLabelText(/looking for the code/);

    mockScan({ data: 'https://example.com' });
    expect(await screen.findByText(/isn’t a voice code/)).toBeTruthy();
    mockScan({ data: code({ e: Date.now() - 1 }) });
    expect(await screen.findByText(/expired/)).toBeTruthy();
    expect(mockKeychain.size).toBe(0);

    mockScan({ data: code() });
    expect(await screen.findByText('Got it. Nyx now speaks with Ada.')).toBeTruthy();
    expect([...mockKeychain.values()]).toEqual([KEY]);
    expect(useVoiceStore.getState()).toMatchObject({
      on: true,
      voiceId: 'madeUpVoiceAda1',
      model: 'eleven_v4',
    });
  });

  it('says how to turn the camera on when it’s off', async () => {
    mockAllowed.mockResolvedValueOnce({ granted: false });
    await renderWithProviders(<VoiceScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Scan from Sentinel Code' }));
    expect(await screen.findByText(/needs the camera/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open Settings' })).toBeTruthy();
    await press('Cancel');
    await waitFor(() => expect(screen.getByLabelText('ElevenLabs API key')).toBeTruthy());
  });
});
