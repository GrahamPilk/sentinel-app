import * as Speech from 'expo-speech';

import { closePlayer, loadAudio, openPlayer, playClip } from '../api/clipPlayer';
import { fetchSpeech } from '../api/elevenLabsApi';
import { canRunNatural, isNaturalInstalled, openNatural } from '../api/naturalVoice';
import { speak, stopSpeaking, warmUpVoice } from '../api/speak';
import { readVoiceKey } from '../api/voiceKey';
import { VoiceError } from '../logic/elevenLabs';
import { NaturalProblem } from '../logic/naturalVoices';
import { useVoiceStore } from '../store/voiceStore';

jest.mock('../api/clipPlayer', () => ({
  loadAudio: jest.fn(() => ({})),
  openPlayer: jest.fn(async () => {}),
  pausePlayer: jest.fn(),
  closePlayer: jest.fn(),
  playClip: jest.fn(async () => {}),
}));
jest.mock('../api/elevenLabsApi', () => ({ fetchSpeech: jest.fn() }));
jest.mock('../api/voiceKey', () => ({ readVoiceKey: jest.fn() }));
jest.mock('../api/naturalVoice', () => ({
  canRunNatural: jest.fn(() => true),
  isNaturalInstalled: jest.fn(() => true),
  openNatural: jest.fn(),
}));

const KEY = 'not_a_real_key_0123456789';
const TEXT = `${'This is the first thing Nyx says to you today. '}${'And this is the second one, said after it, which goes on for quite a bit longer so it is a clip of its own.'}`;
const phone = Speech.speak as jest.Mock;
const make = fetchSpeech as jest.Mock;
const play = playClip as jest.Mock;
/** What was sent to be spoken, and by whom. */
const made = () => make.mock.calls.map(([text]) => text as string);

beforeEach(() => {
  jest.clearAllMocks();
  phone.mockImplementation((_text: string, o: { onDone: () => void }) => o.onDone());
  make.mockImplementation(async (text: string) => new Uint8Array([text.length % 256]));
  play.mockImplementation(async () => {});
  (loadAudio as jest.Mock).mockReturnValue({});
  (readVoiceKey as jest.Mock).mockResolvedValue(KEY);
  useVoiceStore.getState().set({
    source: 'elevenlabs',
    voiceId: 'madeUpVoiceAda1',
    voiceName: 'Ada',
    model: 'eleven_v4_turbo',
  });
});

describe('speak', () => {
  it('says all of it in the person’s voice, in order, then lets go of the speaker', async () => {
    await speak(TEXT);
    expect(made().join(' ')).toBe(TEXT);
    expect(made()).toHaveLength(2);
    expect(play).toHaveBeenCalledTimes(2);
    expect(make.mock.calls[0]![1]).toEqual({
      key: KEY,
      voiceId: 'madeUpVoiceAda1',
      model: 'eleven_v4_turbo',
    });
    expect(phone).not.toHaveBeenCalled();
    expect(closePlayer).toHaveBeenCalledTimes(1);
  });

  it('keeps the audio on when the microphone is next', async () => {
    await speak('Hi there.', { thenListen: true });
    expect(closePlayer).not.toHaveBeenCalled();
  });

  it.each([
    ['it’s off', () => useVoiceStore.getState().set({ source: 'phone' })],
    ['there’s no voice', () => useVoiceStore.getState().set({ voiceId: '' })],
    ['there’s no key', () => (readVoiceKey as jest.Mock).mockResolvedValue(null)],
    ['the keychain is locked', () => (readVoiceKey as jest.Mock).mockRejectedValue(new Error())],
    ['the build is older', () => (loadAudio as jest.Mock).mockReturnValue(null)],
  ])('uses the iPhone’s voice when %s', async (_why, given) => {
    given();
    await speak(TEXT);
    expect(make).not.toHaveBeenCalled();
    expect(phone.mock.calls[0]![0]).toBe(TEXT);
    expect(useVoiceStore.getState().problem).toBeNull();
  });

  it('lets the iPhone finish what ElevenLabs couldn’t, and doesn’t ask again for a refusal', async () => {
    make.mockImplementation(async (text: string) => {
      if (text.startsWith('And')) throw new VoiceError('credits');
      return new Uint8Array(1);
    });
    await speak(TEXT);
    expect(play).toHaveBeenCalledTimes(1);
    expect(phone.mock.calls[0]![0]).toBe(made()[1]);
    expect(useVoiceStore.getState().problem).toMatch(/credits/);

    make.mockClear();
    await speak('Next answer.');
    expect(make).not.toHaveBeenCalled();
    expect(phone).toHaveBeenLastCalledWith('Next answer.', expect.anything());

    // Picking a voice again is a reason to try.
    useVoiceStore.getState().set({ source: 'elevenlabs' });
    await speak('Once more.');
    expect(make).toHaveBeenCalled();
  });

  it('tries again a minute after ElevenLabs couldn’t be reached', async () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
    make.mockRejectedValueOnce(new VoiceError('offline'));
    await speak('First.');
    now.mockReturnValue(1_059_000);
    await speak('Second.');
    expect(make).toHaveBeenCalledTimes(1);
    now.mockReturnValue(1_061_000);
    await speak('Third.');
    expect(make).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it('stops at once when cut off, without the iPhone’s voice taking over', async () => {
    let begun = () => {};
    const playing = new Promise<void>((r) => (begun = r));
    play.mockImplementation(
      (_clip: unknown, signal: AbortSignal) =>
        new Promise<void>((r) => {
          signal.addEventListener('abort', () => r());
          begun();
        }),
    );
    const said = speak(TEXT);
    await playing;
    stopSpeaking();
    await said;
    expect(play).toHaveBeenCalledTimes(1);
    expect(phone).not.toHaveBeenCalled();
    expect((make.mock.calls[0]![2] as AbortSignal).aborted).toBe(true);
    expect(openPlayer).toHaveBeenCalledTimes(1);
  });
});

describe('speak with the natural voice', () => {
  const engine = { say: jest.fn(), close: jest.fn() };
  const open = openNatural as jest.Mock;

  beforeEach(() => {
    engine.say.mockImplementation(async (text: string) => new Uint8Array([text.length % 256]));
    open.mockReset().mockResolvedValue(engine);
    (canRunNatural as jest.Mock).mockReturnValue(true);
    (isNaturalInstalled as jest.Mock).mockReturnValue(true);
    useVoiceStore.getState().set({ source: 'natural', natural: 'am_adam' });
  });
  afterEach(() => jest.useRealTimers());

  it('says all of it on the phone, sends nothing to ElevenLabs, and gives the engine back', async () => {
    await speak(TEXT);
    expect(engine.say.mock.calls.map(([text]) => text).join(' ')).toBe(TEXT);
    expect(engine.say).toHaveBeenCalledWith(expect.any(String), 'am_adam', expect.any(AbortSignal));
    expect(play.mock.calls.map(([clip]) => clip.type)).toEqual(['wav', 'wav']);
    expect(make).not.toHaveBeenCalled();
    expect(phone).not.toHaveBeenCalled();
    expect(engine.close).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['it isn’t downloaded', () => (isNaturalInstalled as jest.Mock).mockReturnValue(false)],
    ['the build can’t run it', () => (canRunNatural as jest.Mock).mockReturnValue(false)],
  ])('uses the iPhone’s voice when %s', async (_why, given) => {
    given();
    await speak(TEXT);
    warmUpVoice();
    expect(open).not.toHaveBeenCalled();
    expect(phone.mock.calls[0]![0]).toBe(TEXT);
    expect(useVoiceStore.getState().problem).toBeNull();
  });

  it('says why it can’t start, and leaves it alone until the person tries again', async () => {
    open.mockRejectedValue(new NaturalProblem('closed'));
    await speak('First.');
    await speak('Second.');
    warmUpVoice();
    expect(open).toHaveBeenCalledTimes(1);
    expect(phone).toHaveBeenCalledTimes(2);
    expect(useVoiceStore.getState().problem).toMatch(/short on memory/);
  });

  it('lets the iPhone finish when a clip fails halfway', async () => {
    engine.say.mockImplementation(async (text: string) => {
      if (text.startsWith('And')) throw new NaturalProblem('start');
      return new Uint8Array(1);
    });
    await speak(TEXT);
    expect(play).toHaveBeenCalledTimes(1);
    expect(phone.mock.calls[0]![0]).toMatch(/^And this is the second one/);
    expect(engine.close).toHaveBeenCalledTimes(1);
  });

  it('doesn’t leave you waiting for a slow start, except when you asked to hear it', async () => {
    jest.useFakeTimers();
    let ready = (_: typeof engine) => {};
    open.mockImplementation(() => new Promise((r) => (ready = r)));
    const said = speak('An answer.');
    await jest.advanceTimersByTimeAsync(8000);
    await said;
    expect(phone).toHaveBeenCalledTimes(1);
    expect(useVoiceStore.getState().problem).toBeNull();
    ready(engine);
    await jest.advanceTimersByTimeAsync(0);
    expect(engine.close).toHaveBeenCalledTimes(1);

    const heard = speak('How I sound.', { patient: true });
    await jest.advanceTimersByTimeAsync(60_000);
    expect(phone).toHaveBeenCalledTimes(1);
    ready(engine);
    await heard;
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('gives the engine back when cut off while it starts', async () => {
    let ready = (_: typeof engine) => {};
    open.mockImplementation(() => new Promise((r) => (ready = r)));
    const said = speak('An answer.');
    await Promise.resolve();
    stopSpeaking();
    await said;
    ready(engine);
    await new Promise((r) => setTimeout(r, 0));
    expect(engine.close).toHaveBeenCalledTimes(1);
    expect(phone).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });
});
