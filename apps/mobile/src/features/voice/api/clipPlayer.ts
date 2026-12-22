import { requireOptionalNativeModule } from 'expo';
import type { AudioPlayer } from 'expo-audio';
import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';

type AudioPackage = typeof import('expo-audio');

/** Builds made before this feature lack the audio module; requiring it there would crash. */
export function loadAudio(): AudioPackage | null {
  if (!requireOptionalNativeModule('ExpoAudio')) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-audio') as AudioPackage;
}

/** A clip that hasn't started by then won't. */
const START_MS = 5000;
const folder = () => new Directory(Paths.cache, 'nyx-voice');

/*
 * One player for everything Nyx says. Removing a player makes expo-audio switch the iPhone's
 * audio off a moment later, which would cut the microphone that opens right after she answers.
 * So it is paused between answers and only removed by `closePlayer`.
 */
let player: AudioPlayer | null = null;
/** expo-audio lets go 100 ms after a player is removed. */
const LET_GO_MS = 300;
let lettingGo: Promise<void> = Promise.resolve();

/** Resolves once a removed player can no longer switch the audio off under the microphone. */
export const speakerFree = () => lettingGo;

/** Takes the speaker. Playing also has to undo what speech recognition set up for the mic. */
export async function openPlayer(audio: AudioPackage, signal: AbortSignal): Promise<void> {
  await audio.setAudioModeAsync({
    playsInSilentMode: true,
    allowsRecording: false,
    interruptionMode: 'doNotMix',
  });
  if (signal.aborted) return;
  player ??= audio.createAudioPlayer(null, { updateInterval: 100, keepAudioSessionActive: true });
}

export const pausePlayer = () => player?.pause();

/** Lets go of the speaker, so music that was playing can go on, and deletes any clip left. */
export function closePlayer(): void {
  if (player) {
    player.pause();
    player.remove();
    player = null;
    lettingGo = new Promise((resolve) => setTimeout(resolve, LET_GO_MS));
  }
  const left = folder();
  if (left.exists) left.delete();
}

export type Clip = { data: Uint8Array; type: 'mp3' | 'wav' };

/** Plays one clip to its end. Rejects when it won't play; resolves at once when stopped. */
export async function playClip({ data, type }: Clip, signal: AbortSignal): Promise<void> {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const file = new File(dir, `${randomUUID()}.${type}`);
  await file.write(data);
  const p = player;
  try {
    if (!p || signal.aborted) return;
    await new Promise<void>((resolve, reject) => {
      const late = setTimeout(() => finish(new Error('did not start')), START_MS);
      const stopped = () => finish();
      const sub = p.addListener('playbackStatusUpdate', (s) => {
        if (s.error) finish(new Error('would not play'));
        else if (s.didJustFinish) finish();
        else if (s.playing) clearTimeout(late);
      });
      function finish(error?: Error) {
        clearTimeout(late);
        sub.remove();
        signal.removeEventListener('abort', stopped);
        if (error) reject(error);
        else resolve();
      }
      signal.addEventListener('abort', stopped);
      p.replace({ uri: file.uri });
      p.play();
    });
  } finally {
    if (file.exists) file.delete();
  }
}
