import { Directory, File, Paths } from 'expo-file-system';
import { AppState, TurboModuleRegistry } from 'react-native';

import { NaturalProblem, SPACE_NEEDED, type NaturalVoice } from '../logic/naturalVoices';
import { toWav } from '../logic/wav';

type EnginePackage = typeof import('react-native-executorch');
type BlobPackage = typeof import('react-native-blob-util');
type Engine = Awaited<ReturnType<typeof createEngine>>;

/** Expo Go and builds made before this feature lack the speech engine; requiring it would crash. */
export const canRunNatural = () =>
  TurboModuleRegistry.get('RnExecutorch') !== null &&
  TurboModuleRegistry.get('ReactNativeBlobUtil') !== null;

function loadPackage(): EnginePackage {
  if (!canRunNatural()) throw new NaturalProblem('build');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const engine = require('react-native-executorch') as EnginePackage;
  // It would report each download, with the phone's region, to the company that makes it.
  engine.setTelemetryEnabled(false);
  return engine;
}

/**
 * Kokoro for US English. Every address in it is replaced by a file once it's downloaded.
 *
 * Its optional part-of-speech file (`taggerSource`) must stay out: it was made from the Brown
 * Corpus, which isn't cleared for commercial use (phonemis, THIRD_PARTY_NOTICES.md). Without it
 * a word like "read" can come out in the wrong tense.
 */
function kokoro(engine: EnginePackage) {
  const { phonemizer, ...rest } = engine.models.textToSpeech.KOKORO.EN_US.DEFAULT;
  const { lang, lexiconSource, neuralModelSource } = phonemizer;
  return { ...rest, phonemizer: { lang, lexiconSource, neuralModelSource } };
}
const createEngine = async (engine: EnginePackage) =>
  engine.createKokoroTextToSpeech(await engine.download(kokoro(engine)));

/** Where the engine's `download` keeps its files. Nothing else in Sentinel uses it. */
const folder = () => new Directory(Paths.document, 'react-native-executorch');
/** Written last, with what was downloaded, so half a download never counts. */
const installedMark = () => new File(folder(), 'sentinel-installed.json');
/** There while the engine is in memory and Sentinel is on screen. See `start`. */
const runningMark = () => new File(folder(), 'sentinel-running');

export const isNaturalInstalled = () => installedMark().exists;

/** Gets the voice onto the phone, or the rest of it when it was cut short before. */
export async function downloadNatural(
  onProgress: (part: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const engine = loadPackage();
  if (Paths.availableDiskSpace < SPACE_NEEDED) throw new NaturalProblem('space');
  const dir = folder();
  dir.create({ intermediates: true, idempotent: true });
  // Anyone can download it again, so it doesn't belong in the person's iCloud backup.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { fs } = require('react-native-blob-util') as BlobPackage;
  const path = decodeURI(dir.uri).replace(/^file:\/\/|\/$/g, '');
  await fs.excludeFromBackup(path).catch(() => {});
  await engine.download(kokoro(engine), { onProgress, signal });
  installedMark().writeSync(JSON.stringify(kokoro(engine)));
}

/** Deletes the voice from the phone. */
export async function deleteNatural(): Promise<void> {
  await letGo();
  const dir = folder();
  if (dir.exists) dir.delete();
}

/** How long the engine stays in memory with nothing to say. It holds hundreds of megabytes. */
const IDLE_MS = 120_000;
let engine: Promise<Engine> | null = null;
/** Answers being spoken with it right now. */
let users = 0;
let idle: ReturnType<typeof setTimeout> | undefined;
/** The engine does one thing at a time. */
let queue: Promise<unknown> = Promise.resolve();
let watching = false;
/** Whether the running mark on the phone is this session's own. */
let marked = false;

function markRunning(on: boolean): void {
  marked = on;
  const mark = runningMark();
  if (on && !mark.exists) mark.create();
  else if (!on && mark.exists) mark.delete();
}

/** Sentinel leaving the screen isn't a crash, and a good moment to give the memory back. */
function watchApp(): void {
  if (watching) return;
  watching = true;
  AppState.addEventListener('change', (state) => {
    if (!engine) return;
    markRunning(state === 'active');
    if (state === 'background' && users === 0) void letGo();
  });
}

async function start(): Promise<Engine> {
  const pack = loadPackage();
  // An update of Sentinel can bring a newer voice, which the old files don't fit.
  if (!isNaturalInstalled() || installedMark().textSync() !== JSON.stringify(kokoro(pack))) {
    if (folder().exists) folder().delete();
    throw new NaturalProblem('missing');
  }
  // iOS closes an app that takes too much memory without a word. Then this mark is still here,
  // and trying again would close it again, so that has to be the person's choice.
  if (runningMark().exists && !marked) throw new NaturalProblem('closed');
  markRunning(true);
  watchApp();
  try {
    const made = await createEngine(pack);
    // The first words are the slowest, so they're said here, where nobody is waiting for them.
    await collect(made, 'Hi.', 'af_heart');
    return made;
  } catch {
    markRunning(false);
    throw new NaturalProblem('start');
  }
}

/** Takes the engine out of memory once it has finished what it's doing. */
async function letGo(): Promise<void> {
  clearTimeout(idle);
  const old = engine;
  if (!old) return;
  engine = null;
  const last = queue;
  queue = (async () => {
    const made = await old.catch(() => null);
    await last;
    made?.dispose();
    markRunning(false);
  })().catch(() => {});
  await queue;
}

function restIdle(): void {
  clearTimeout(idle);
  idle = setTimeout(() => {
    if (users === 0) void letGo();
    else restIdle();
  }, IDLE_MS);
}

async function collect(from: Engine, text: string, voice: NaturalVoice, signal?: AbortSignal) {
  const parts: Float32Array[] = [];
  let sampleRate = 24_000;
  for await (const chunk of from.synthesize(text, { voice })) {
    if (signal?.aborted) break;
    parts.push(chunk.audio);
    sampleRate = chunk.sampleRate;
  }
  return toWav(parts, sampleRate);
}

export type OpenNatural = {
  /** Makes one clip, as a WAV file. */
  say: (text: string, voice: NaturalVoice, signal: AbortSignal) => Promise<Uint8Array>;
  /** Call it once Nyx is done, so the memory can be given back later. */
  close: () => void;
};

/** Starts the engine, or joins the one that's running. Takes seconds the first time. */
export async function openNatural(): Promise<OpenNatural> {
  users++;
  let open = true;
  const close = () => {
    if (open) users--;
    open = false;
    restIdle();
  };
  const before = queue;
  const mine = (engine ??= before.then(start));
  try {
    const made = await mine;
    return {
      close,
      say: (text, voice, signal) => {
        const clip = queue.then(async () => {
          if (signal.aborted) throw new Error('stopped');
          const stop = () => made.synthesizeStop();
          signal.addEventListener('abort', stop);
          try {
            return await collect(made, text, voice, signal);
          } catch {
            throw new NaturalProblem('start');
          } finally {
            signal.removeEventListener('abort', stop);
          }
        });
        queue = clip.catch(() => {});
        return clip;
      },
    };
  } catch (e) {
    if (engine === mine) engine = null;
    close();
    throw e;
  }
}

/** Forgets that Sentinel closed with this voice on, because the person wants to try again. */
export function tryNaturalAgain(): void {
  if (!marked) markRunning(false);
}
