import NetInfo from '@react-native-community/netinfo';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { Alert, Text } from 'react-native';

import { renderWithProviders } from '@/lib/testing';

import { fetchVoices } from '../api/elevenLabsApi';
import { cancelNatural, getNatural, removeNatural } from '../api/naturalDownload';
import { canRunNatural } from '../api/naturalVoice';
import { useVoiceLabel } from '../hooks/useVoice';
import { VoiceError } from '../logic/elevenLabs';
import { voiceCodeText } from '../logic/voiceCode.fixture';
import { VoiceScreen } from '../screens/VoiceScreen';
import { useNaturalStore } from '../store/naturalStore';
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

jest.mock('../api/naturalVoice', () => ({
  ...jest.requireActual('../api/naturalVoice'),
  canRunNatural: jest.fn(() => true),
}));
jest.mock('../api/naturalDownload', () => ({
  lookForNatural: jest.fn(),
  getNatural: jest.fn(),
  cancelNatural: jest.fn(),
  removeNatural: jest.fn(),
}));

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
  useVoiceStore.setState({ ...useVoiceStore.getInitialState(), source: 'elevenlabs' }, true);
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
      source: 'elevenlabs',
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
    expect(useVoiceStore.getState()).toMatchObject({
      source: 'elevenlabs',
      voiceId: 'madeUpVoiceCyd3',
    });
  });

  it('scans the key, voice and model from Sentinel Code', async () => {
    await renderWithProviders(<VoiceScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Scan from Sentinel Code' }));
    await screen.findByLabelText(/looking for the code/);

    await act(async () => mockScan({ data: 'https://example.com' }));
    expect(await screen.findByText(/isn’t a voice code/)).toBeTruthy();
    await act(async () => mockScan({ data: code({ e: Date.now() - 1 }) }));
    expect(await screen.findByText(/expired/)).toBeTruthy();
    expect(mockKeychain.size).toBe(0);

    await act(async () => mockScan({ data: code() }));
    expect(await screen.findByText('Got it. Nyx now speaks with Ada.')).toBeTruthy();
    expect([...mockKeychain.values()]).toEqual([KEY]);
    expect(useVoiceStore.getState()).toMatchObject({
      source: 'elevenlabs',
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

describe('VoiceScreen with the natural voice', () => {
  const natural = (state: Partial<ReturnType<typeof useNaturalStore.getState>>) =>
    act(async () => useNaturalStore.setState(state));

  beforeEach(() => {
    jest.clearAllMocks();
    (canRunNatural as jest.Mock).mockReturnValue(true);
    useVoiceStore.getState().set({ source: 'phone' });
    useNaturalStore.setState({ ...useNaturalStore.getInitialState(), installed: false }, true);
  });
  afterEach(() => jest.restoreAllMocks());

  it('downloads it, shows how far it is, and offers its voices', async () => {
    jest.spyOn(NetInfo, 'fetch').mockResolvedValue({ type: 'wifi' } as never);
    await renderWithProviders(<VoiceScreen />);
    expect(screen.queryByText(/Kokoro/)).toBeNull();
    await fireEvent.press(screen.getByText('Natural'));
    expect(screen.getByText(/works offline/)).toBeTruthy();
    await press('Download (360 MB)');
    await waitFor(() => expect(getNatural).toHaveBeenCalledTimes(1));

    await natural({ step: 'downloading', progress: 0.426 });
    expect(screen.getByRole('progressbar').props.accessibilityValue).toMatchObject({ now: 42 });
    await press('Cancel');
    expect(cancelNatural).toHaveBeenCalledTimes(1);

    await natural({ step: 'idle', installed: true });
    await fireEvent.press(screen.getByText('Michael'));
    expect(useVoiceStore.getState()).toMatchObject({ source: 'natural', natural: 'am_michael' });
  });

  it('asks before using mobile data, and before deleting it', async () => {
    const asked = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const answer = (n: number) => asked.mock.calls.at(-1)![2]![n]!.onPress!();
    jest.spyOn(NetInfo, 'fetch').mockResolvedValue({ type: 'cellular' } as never);
    useVoiceStore.getState().set({ source: 'natural' });
    await renderWithProviders(<VoiceScreen />);
    await press('Download (360 MB)');
    await waitFor(() => expect(asked).toHaveBeenCalledTimes(1));
    expect(getNatural).not.toHaveBeenCalled();
    answer(1);
    expect(getNatural).toHaveBeenCalledTimes(1);

    await natural({ installed: true });
    await fireEvent.press(screen.getByText('Delete download'));
    expect(removeNatural).not.toHaveBeenCalled();
    answer(1);
    expect(removeNatural).toHaveBeenCalledTimes(1);
  });

  it('says so when the build can’t run it', async () => {
    (canRunNatural as jest.Mock).mockReturnValue(false);
    useVoiceStore.getState().set({ source: 'natural' });
    await renderWithProviders(<VoiceScreen />);
    expect(screen.getByText(/needs a newer build/)).toBeTruthy();
    expect(screen.queryByText(/Download/)).toBeNull();
  });
});

describe('useVoiceLabel', () => {
  const Label = () => <Text>{useVoiceLabel()}</Text>;

  it('names the voice Nyx really has', async () => {
    mockKeychain.set('sentinel.elevenlabs', KEY);
    useNaturalStore.setState({ installed: false });
    useVoiceStore.getState().set({ source: 'natural', natural: 'am_adam' });
    await renderWithProviders(<Label />);
    expect(screen.getByText('The iPhone’s voice. Tap to change it')).toBeTruthy();
    await act(async () => useNaturalStore.setState({ installed: true }));
    expect(screen.getByText('Natural: Adam')).toBeTruthy();
    await act(async () =>
      useVoiceStore.getState().set({ source: 'elevenlabs', voiceId: 'madeUpVoiceAda1' }),
    );
    expect(await screen.findByText('ElevenLabs: madeUpVoiceAda1')).toBeTruthy();
    await act(async () => useVoiceStore.getState().failed('It broke.', 0));
    expect(screen.getByText('It broke.')).toBeTruthy();
  });
});
