import { Directory, Paths } from 'expo-file-system';

import { closePlayer, openPlayer, playClip, speakerFree } from '../api/clipPlayer';

type Status = { error?: string; didJustFinish?: boolean; playing?: boolean };
let tell: (s: Status) => void = () => {};
const player = {
  addListener: jest.fn((_event: string, fn: (s: Status) => void) => {
    tell = fn;
    return { remove: jest.fn() };
  }),
  replace: jest.fn(),
  play: jest.fn(),
  pause: jest.fn(),
  remove: jest.fn(),
};
const audio = {
  setAudioModeAsync: jest.fn(async () => {}),
  createAudioPlayer: jest.fn(() => player),
};
const open = (signal = new AbortController().signal) =>
  openPlayer(audio as unknown as Parameters<typeof openPlayer>[0], signal);
const until = async (ok: () => boolean) => {
  for (let i = 0; i < 50 && !ok(); i++) await new Promise((r) => setTimeout(r, 1));
};
const clips = () => {
  const dir = new Directory(Paths.cache, 'nyx-voice');
  return dir.exists ? dir.list() : [];
};

beforeEach(() => jest.clearAllMocks());
afterEach(() => closePlayer());

describe('clip player', () => {
  it('plays a clip to its end and leaves no file behind', async () => {
    await open();
    const done = playClip(
      { data: new Uint8Array([1, 2]), type: 'mp3' },
      new AbortController().signal,
    );
    await until(() => player.play.mock.calls.length > 0);
    expect(clips()).toHaveLength(1);
    tell({ playing: true });
    tell({ didJustFinish: true });
    await done;
    expect(clips()).toHaveLength(0);
  });

  it('says so when a clip won’t play', async () => {
    await open();
    const done = playClip({ data: new Uint8Array([1]), type: 'mp3' }, new AbortController().signal);
    await until(() => player.play.mock.calls.length > 0);
    tell({ error: 'bad data' });
    await expect(done).rejects.toThrow('would not play');
    expect(clips()).toHaveLength(0);
  });

  it('ends at once when stopped', async () => {
    await open();
    const stop = new AbortController();
    const done = playClip({ data: new Uint8Array([1]), type: 'mp3' }, stop.signal);
    await until(() => player.play.mock.calls.length > 0);
    stop.abort();
    await expect(done).resolves.toBeUndefined();
  });

  it('keeps one player across answers, and the microphone waits after it is removed', async () => {
    await open();
    await open();
    expect(audio.createAudioPlayer).toHaveBeenCalledTimes(1);
    closePlayer();
    expect(player.remove).toHaveBeenCalledTimes(1);
    const before = Date.now();
    await speakerFree();
    expect(Date.now() - before).toBeGreaterThanOrEqual(200);
  });

  it('opens nothing when stopped while it was getting ready', async () => {
    const stop = new AbortController();
    stop.abort();
    await open(stop.signal);
    expect(audio.createAudioPlayer).not.toHaveBeenCalled();
  });
});
