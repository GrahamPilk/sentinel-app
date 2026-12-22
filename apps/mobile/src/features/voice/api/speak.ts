import * as Speech from 'expo-speech';

import { toClips } from '../logic/clips';
import { VoiceProblem } from '../logic/problem';
import { useVoiceStore } from '../store/voiceStore';
import { type Clip, closePlayer, loadAudio, openPlayer, pausePlayer, playClip } from './clipPlayer';
import { fetchSpeech } from './elevenLabsApi';
import { canRunNatural, isNaturalInstalled, openNatural, type OpenNatural } from './naturalVoice';
import { readVoiceKey } from './voiceKey';

const LOCALE = Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
/** After a passing failure, how long Nyx keeps to the iPhone's voice before trying hers again. */
const REST_MS = 60_000;
/** Longer than this without a word feels broken. */
const START_MS = 8000;

let turn = new AbortController();

type Options = {
  /** The microphone opens right after, so the iPhone's audio has to stay on. */
  thenListen?: boolean;
};
type SpeakOptions = Options & {
  /** Waits for the chosen voice however long it takes to start, to hear that one. */
  patient?: boolean;
};

/**
 * Says `text` out loud in the voice the person chose. Resolves when Nyx is done or was stopped.
 * Whatever that voice can't say, the iPhone's own does, from that sentence on.
 */
export async function speak(
  text: string,
  { thenListen = false, patient = false }: SpeakOptions = {},
): Promise<void> {
  stopSpeaking({ thenListen: true });
  const mine = (turn = new AbortController());
  const rest = await sayChosen(text, mine.signal, patient);
  if (rest && !mine.signal.aborted) await sayWithPhone(rest);
  if (!thenListen && !mine.signal.aborted) closePlayer();
}

/** Stops Nyx mid-sentence. */
export function stopSpeaking({ thenListen = false }: Options = {}): void {
  turn.abort();
  void Speech.stop();
  if (thenListen) pausePlayer();
  else closePlayer();
}

type ChosenVoice = {
  make: (text: string) => Promise<Clip>;
  /** What to say when it fails without saying why. */
  failed: string;
  close?: () => void;
};

/** The voice the person chose, ready to speak, or null when it isn't set up (yet). */
async function chosenVoice(signal: AbortSignal, patient: boolean): Promise<ChosenVoice | null> {
  const { source, natural, voiceId, model } = useVoiceStore.getState();
  if (source === 'elevenlabs' && voiceId) {
    const key = await readVoiceKey().catch(() => null);
    if (!key) return null;
    return {
      make: async (text) => ({
        data: await fetchSpeech(text, { key, voiceId, model }, signal),
        type: 'mp3',
      }),
      failed: 'This iPhone couldn’t play the ElevenLabs voice.',
    };
  }
  if (source === 'natural' && canRunNatural() && isNaturalInstalled()) {
    const engine = await openInTime(signal, patient ? Infinity : START_MS);
    if (!engine) return null;
    return {
      make: async (text) => ({ data: await engine.say(text, natural, signal), type: 'wav' }),
      failed: 'This iPhone couldn’t play the natural voice.',
      close: engine.close,
    };
  }
  return null;
}

/** Says it with the chosen voice and gives back what is left to say. */
async function sayChosen(text: string, signal: AbortSignal, patient: boolean): Promise<string> {
  const audio = loadAudio();
  if (!audio || Date.now() < useVoiceStore.getState().restUntil) return text;
  let voice: ChosenVoice | null;
  try {
    voice = await chosenVoice(signal, patient);
  } catch (e) {
    if (!signal.aborted) report(e);
    return text;
  }
  if (!voice || signal.aborted) {
    voice?.close?.();
    return text;
  }

  const { make, failed, close } = voice;
  const clips = toClips(text);
  const start = (i: number) => {
    const clip = clips[i];
    if (clip === undefined) return null;
    const made = make(clip);
    // It may fail while the clip before is still playing; it's looked at when its turn comes.
    made.catch(() => {});
    return made;
  };
  let next = start(0);
  let i = 0;
  try {
    await openPlayer(audio, signal);
    for (; next; i++) {
      const clip = await next;
      // One clip ahead, so she doesn't pause between them, and no more, so cutting in is cheap.
      next = start(i + 1);
      await playClip(clip, signal);
      if (signal.aborted) return '';
    }
    return '';
  } catch (e) {
    if (signal.aborted) return '';
    report(e, failed);
    return clips.slice(i).join(' ');
  } finally {
    close?.();
  }
}

function report(e: unknown, otherwise = 'This iPhone couldn’t start the natural voice.'): void {
  const known = e instanceof VoiceProblem;
  useVoiceStore
    .getState()
    .failed(known ? e.message : otherwise, known && e.lasting ? Infinity : Date.now() + REST_MS);
}

/**
 * The natural voice's engine, unless it takes so long that the iPhone's voice had better answer.
 * It then goes on starting, and is ready for the next answer.
 */
function openInTime(signal: AbortSignal, ms: number): Promise<OpenNatural | null> {
  return new Promise((resolve, reject) => {
    let waiting = true;
    const done = () => {
      waiting = false;
      clearTimeout(late);
      signal.removeEventListener('abort', giveUp);
    };
    const giveUp = () => {
      done();
      resolve(null);
    };
    const late = ms === Infinity ? undefined : setTimeout(giveUp, ms);
    signal.addEventListener('abort', giveUp);
    openNatural().then(
      (engine) => {
        if (!waiting) return engine.close();
        done();
        resolve(engine);
      },
      (e: unknown) => {
        if (!waiting) return report(e);
        done();
        reject(e);
      },
    );
  });
}

/** Starts the natural voice while the person is still talking, so its first answer is quick. */
export function warmUpVoice(): void {
  const { source, restUntil } = useVoiceStore.getState();
  if (source !== 'natural' || Date.now() < restUntil) return;
  if (!canRunNatural() || !isNaturalInstalled()) return;
  // If it can't start, the answer that needs it finds out and says so.
  openNatural().then(
    (engine) => engine.close(),
    () => {},
  );
}

function sayWithPhone(text: string): Promise<void> {
  return new Promise((resolve) => {
    Speech.speak(text, {
      language: LOCALE,
      rate: 1.02,
      pitch: 1.05,
      onDone: () => resolve(),
      onStopped: () => resolve(),
      onError: () => resolve(),
    });
  });
}
