import * as FileSystem from 'expo-file-system';
import * as ReactNative from 'react-native';

import type * as DownloadModule from '../api/naturalDownload';
import type * as VoiceModule from '../api/naturalVoice';
import type * as NaturalStoreModule from '../store/naturalStore';
import type * as VoiceStoreModule from '../store/voiceStore';

const { Directory, File, Paths } = FileSystem;
// Taken once: after a restart, React Native would hand out new copies.
const { AppState, TurboModuleRegistry } = ReactNative;
const PACK = {
  name: 'kokoro',
  phonemizer: { lang: 'en-us', taggerSource: 'https://example.com/tags.json' },
  voices: { af_heart: 'https://example.com/af_heart.bin' },
};
const mockTts = {
  synthesize: jest.fn(),
  synthesizeStop: jest.fn(),
  dispose: jest.fn(),
};
const mockEngine = {
  setTelemetryEnabled: jest.fn(),
  models: { textToSpeech: { KOKORO: { EN_US: { DEFAULT: PACK } } } },
  download: jest.fn(),
  createKokoroTextToSpeech: jest.fn(),
};
const mockExclude = jest.fn(async () => {});
jest.mock('react-native-executorch', () => mockEngine);
jest.mock('react-native-blob-util', () => ({ fs: { excludeFromBackup: mockExclude } }));
jest.mock('../api/speak', () => ({ stopSpeaking: jest.fn() }));

const dir = () => new Directory(Paths.document, 'react-native-executorch');
const running = () => new File(dir(), 'sentinel-running');
const signal = () => new AbortController().signal;

let appChanged: ((state: string) => void)[] = [];
const app = (state: string) => {
  AppState.currentState = state as typeof AppState.currentState;
  appChanged.forEach((tell) => tell(state));
};

const launched: { deleteNatural: () => Promise<void> }[] = [];
/** Starts Sentinel afresh, on the same phone with the same files. */
function launch() {
  jest.resetModules();
  jest.doMock('expo-file-system', () => FileSystem);
  jest.doMock('react-native', () => ({ AppState, TurboModuleRegistry }));
  /* eslint-disable @typescript-eslint/no-require-imports */
  const app = {
    ...(require('../api/naturalVoice') as typeof VoiceModule),
    ...(require('../api/naturalDownload') as typeof DownloadModule),
    natural: (require('../store/naturalStore') as typeof NaturalStoreModule).useNaturalStore,
    voice: (require('../store/voiceStore') as typeof VoiceStoreModule).useVoiceStore,
  };
  /* eslint-enable @typescript-eslint/no-require-imports */
  launched.push(app);
  return app;
}

beforeEach(() => {
  jest.clearAllMocks();
  if (dir().exists) dir().delete();
  appChanged = [];
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, tell) => {
    appChanged.push(tell as (state: string) => void);
    return { remove: () => (appChanged = appChanged.filter((x) => x !== tell)) } as never;
  });
  jest.spyOn(TurboModuleRegistry, 'get').mockReturnValue({} as never);
  jest.spyOn(Paths, 'availableDiskSpace', 'get').mockReturnValue(5e9);
  mockEngine.download.mockImplementation(async (pack: unknown) => pack);
  mockEngine.createKokoroTextToSpeech.mockResolvedValue(mockTts);
  mockTts.synthesize.mockImplementation(async function* () {
    yield { audio: new Float32Array([0, 1]), sampleRate: 24_000 };
    yield { audio: new Float32Array([-1]), sampleRate: 24_000 };
  });
});
afterEach(async () => {
  jest.useRealTimers();
  // Lets go of the engine, whose clock would keep Jest waiting.
  for (const { deleteNatural } of launched.splice(0)) await deleteNatural();
  jest.restoreAllMocks();
});

describe('the natural voice', () => {
  it('downloads without reporting it, keeps it out of backups, and becomes Nyx’s voice', async () => {
    const { getNatural, natural, voice, isNaturalInstalled } = launch();
    expect(isNaturalInstalled()).toBe(false);
    await getNatural();
    expect(mockEngine.setTelemetryEnabled).toHaveBeenCalledWith(false);
    expect(mockEngine.setTelemetryEnabled.mock.invocationCallOrder[0]).toBeLessThan(
      mockEngine.download.mock.invocationCallOrder[0]!,
    );
    expect(mockExclude).toHaveBeenCalledWith(
      expect.stringMatching(/^\/.*react-native-executorch$/),
    );
    expect(isNaturalInstalled()).toBe(true);
    expect(natural.getState()).toMatchObject({ installed: true, step: 'idle', problem: null });
    expect(voice.getState().source).toBe('natural');
  });

  it('never fetches the file that isn’t cleared for commercial use', async () => {
    await launch().getNatural();
    const fetched = JSON.stringify(mockEngine.download.mock.calls);
    expect(fetched).toContain('af_heart.bin');
    expect(fetched).not.toContain('tags.json');
  });

  it('makes one WAV of everything the engine says', async () => {
    const { getNatural, openNatural } = launch();
    await getNatural();
    const { say, close } = await openNatural();
    const wav = await say('Hello.', 'am_adam', signal());
    close();
    expect(mockTts.synthesize).toHaveBeenLastCalledWith('Hello.', { voice: 'am_adam' });
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe('RIFF');
    expect([...new Int16Array(wav.slice(44).buffer)]).toEqual([0, 32767, -32767]);
    // Started once, for both the download and the answer.
    expect(mockEngine.createKokoroTextToSpeech).toHaveBeenCalledTimes(1);
  });

  it('stops the engine when Nyx is cut off', async () => {
    const { getNatural, openNatural } = launch();
    await getNatural();
    const { say, close } = await openNatural();
    const stop = new AbortController();
    mockTts.synthesize.mockImplementation(async function* () {
      stop.abort();
      yield { audio: new Float32Array(1), sampleRate: 24_000 };
    });
    await say('Hello.', 'af_heart', stop.signal);
    expect(mockTts.synthesizeStop).toHaveBeenCalledTimes(1);
    await expect(say('More.', 'af_heart', stop.signal)).rejects.toThrow('stopped');
    close();
  });

  it('won’t start again after iOS closed Sentinel with it on, until the person says so', async () => {
    const first = launch();
    await first.getNatural();
    expect(running().exists).toBe(true);

    // Sentinel was killed: nothing had the chance to tidy up.
    const second = launch();
    await expect(second.openNatural()).rejects.toMatchObject({ why: 'closed', lasting: true });
    second.tryNaturalAgain();
    (await second.openNatural()).close();
    expect(mockEngine.createKokoroTextToSpeech).toHaveBeenCalledTimes(2);
  });

  it('gives the memory back when Sentinel leaves the screen, but not mid-answer', async () => {
    const { getNatural, openNatural } = launch();
    await getNatural();
    const { close } = await openNatural();
    app('background');
    expect(running().exists).toBe(false);
    expect(mockTts.dispose).not.toHaveBeenCalled();
    app('active');
    expect(running().exists).toBe(true);
    close();
    app('background');
    await new Promise((r) => setTimeout(r, 0));
    expect(mockTts.dispose).toHaveBeenCalledTimes(1);
    app('active');
    (await openNatural()).close();
    expect(mockEngine.createKokoroTextToSpeech).toHaveBeenCalledTimes(2);
  });

  it('gives the memory back after a while with nothing to say', async () => {
    jest.useFakeTimers();
    await launch().getNatural();
    await jest.advanceTimersByTimeAsync(119_000);
    expect(mockTts.dispose).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(2000);
    expect(mockTts.dispose).toHaveBeenCalledTimes(1);
    expect(running().exists).toBe(false);
  });

  it('asks for a new download when an update brings another version of the voice', async () => {
    await launch().getNatural();
    new File(dir(), 'sentinel-installed.json').writeSync('{"name":"older"}');
    const { openNatural, isNaturalInstalled } = launch();
    await expect(openNatural()).rejects.toMatchObject({ why: 'missing' });
    expect(isNaturalInstalled()).toBe(false);
  });

  it('goes on with the download after Sentinel was off the screen', async () => {
    const { getNatural, natural } = launch();
    mockEngine.download.mockImplementationOnce(async () => {
      app('background');
      setTimeout(() => app('active'), 5);
      throw new Error('connection lost');
    });
    await getNatural();
    expect(natural.getState()).toMatchObject({ installed: true, problem: null });
  });

  it('says so when the download stops or there’s no room, and can be asked again', async () => {
    const { getNatural, natural, voice } = launch();
    mockEngine.download.mockRejectedValueOnce(new Error('offline'));
    await getNatural();
    expect(natural.getState().problem).toMatch(/Check your connection/);
    jest.spyOn(Paths, 'availableDiskSpace', 'get').mockReturnValue(1e8);
    await getNatural();
    expect(natural.getState()).toMatchObject({ installed: false, step: 'idle' });
    expect(natural.getState().problem).toMatch(/1 GB free/);
    expect(voice.getState().source).toBe('phone');
  });

  it('leaves nothing behind when cancelled', async () => {
    const { getNatural, cancelNatural, natural } = launch();
    let seen = {};
    mockEngine.download.mockImplementation(
      (_pack: unknown, o: { signal: AbortSignal; onProgress: (p: number) => void }) =>
        new Promise((_, reject) => {
          o.onProgress(0.4);
          o.signal.addEventListener('abort', () => reject(new Error('aborted')));
          seen = natural.getState();
          cancelNatural();
        }),
    );
    await getNatural();
    expect(seen).toMatchObject({ step: 'downloading', progress: 0.4 });
    expect(dir().exists).toBe(false);
    expect(natural.getState()).toMatchObject({ installed: false, step: 'idle', problem: null });
  });

  it('deletes the voice and goes back to the iPhone’s', async () => {
    const { getNatural, removeNatural, natural, voice } = launch();
    await getNatural();
    await removeNatural();
    expect(mockTts.dispose).toHaveBeenCalled();
    expect(dir().exists).toBe(false);
    expect(natural.getState().installed).toBe(false);
    expect(voice.getState().source).toBe('phone');
  });

  it('can’t run in a build without the engine', async () => {
    jest.spyOn(TurboModuleRegistry, 'get').mockReturnValue(null);
    const { canRunNatural, getNatural, natural } = launch();
    expect(canRunNatural()).toBe(false);
    await getNatural();
    expect(natural.getState().problem).toMatch(/newer build/);
  });
});
