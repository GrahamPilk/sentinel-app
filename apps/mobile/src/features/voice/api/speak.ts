import * as Speech from 'expo-speech';

import { toClips } from '../logic/clips';
import { VoiceError } from '../logic/elevenLabs';
import { useVoiceStore } from '../store/voiceStore';
import { closePlayer, loadAudio, openPlayer, pausePlayer, playClip } from './clipPlayer';
import { fetchSpeech } from './elevenLabsApi';
import { readVoiceKey } from './voiceKey';

const LOCALE = Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
/** After ElevenLabs didn't answer, how long Nyx keeps to the iPhone's voice before asking again. */
const REST_MS = 60_000;

let turn = new AbortController();

type Options = {
  /** The microphone opens right after, so the iPhone's audio has to stay on. */
  thenListen?: boolean;
};

/**
 * Says `text` out loud, in the person's own ElevenLabs voice when they set one up, else in the
 * iPhone's. Resolves when Nyx is done or was stopped. Whatever ElevenLabs can't say, the
 * iPhone's voice does, from that sentence on.
 */
export async function speak(text: string, { thenListen = false }: Options = {}): Promise<void> {
  stopSpeaking({ thenListen: true });
  const mine = (turn = new AbortController());
  const rest = await sayOwn(text, mine.signal);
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

/** Says it with ElevenLabs and gives back what is left to say. */
async function sayOwn(text: string, signal: AbortSignal): Promise<string> {
  const { on, voiceId, model, restUntil, failed } = useVoiceStore.getState();
  if (!on || !voiceId || Date.now() < restUntil) return text;
  const audio = loadAudio();
  const key = audio && (await readVoiceKey().catch(() => null));
  if (!audio || !key || signal.aborted) return text;

  const clips = toClips(text);
  const make = (i: number) => {
    const clip = clips[i];
    if (clip === undefined) return null;
    const made = fetchSpeech(clip, { key, voiceId, model }, signal);
    // It may fail while the clip before is still playing; it's looked at when its turn comes.
    made.catch(() => {});
    return made;
  };
  let next = make(0);
  let i = 0;
  try {
    await openPlayer(audio, signal);
    for (; next; i++) {
      const mp3 = await next;
      // One clip ahead, so she doesn't pause between them, and no more, so cutting in is cheap.
      next = make(i + 1);
      await playClip(mp3, signal);
      if (signal.aborted) return '';
    }
    return '';
  } catch (e) {
    if (signal.aborted) return '';
    const lasting = e instanceof VoiceError && e.lasting;
    failed(
      e instanceof VoiceError ? e.message : 'This iPhone couldn’t play the ElevenLabs voice.',
      lasting ? Infinity : Date.now() + REST_MS,
    );
    return clips.slice(i).join(' ');
  }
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
