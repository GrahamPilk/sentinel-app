import { AppState } from 'react-native';

import { VoiceProblem } from '../logic/problem';
import { useNaturalStore } from '../store/naturalStore';
import { useVoiceStore } from '../store/voiceStore';
import { deleteNatural, downloadNatural, isNaturalInstalled, openNatural } from './naturalVoice';
import { stopSpeaking } from './speak';

const set = useNaturalStore.setState;
let job: AbortController | null = null;

export function lookForNatural(): void {
  set({ installed: isNaturalInstalled() });
}

function onScreen(): Promise<void> {
  if (AppState.currentState === 'active') return Promise.resolve();
  return new Promise((resolve) => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      sub.remove();
      resolve();
    });
  });
}

/** Downloads the natural voice, starts it once, and makes it Nyx's voice. */
export async function getNatural(): Promise<void> {
  if (job) return;
  const { signal } = (job = new AbortController());
  let left = false;
  const sub = AppState.addEventListener('change', (state) => {
    if (state === 'background') left = true;
  });
  set({ step: 'downloading', progress: 0, problem: null });
  try {
    for (let done = false; !done;) {
      try {
        await downloadNatural((progress) => set({ progress }), signal);
        done = true;
      } catch (e) {
        // iOS cuts the download off when Sentinel leaves the screen. Go on from there after.
        if (signal.aborted || !left || e instanceof VoiceProblem) throw e;
        await onScreen();
        left = false;
      }
    }
    if (signal.aborted) throw new Error('stopped');
    set({ step: 'starting' });
    (await openNatural()).close();
    if (!signal.aborted) useVoiceStore.getState().set({ source: 'natural' });
  } catch (e) {
    if (signal.aborted) await deleteNatural();
    else {
      const known = e instanceof VoiceProblem;
      set({ problem: known ? e.message : 'The download stopped. Check your connection.' });
    }
  } finally {
    sub.remove();
    job = null;
    set({ step: 'idle' });
    lookForNatural();
  }
}

/** Stops the download and deletes what came in. */
export function cancelNatural(): void {
  job?.abort();
}

/** Deletes the natural voice, and goes back to the iPhone's if Nyx was using it. */
export async function removeNatural(): Promise<void> {
  stopSpeaking();
  const { source, set: choose } = useVoiceStore.getState();
  if (source === 'natural') choose({ source: 'phone' });
  await deleteNatural();
  set({ problem: null });
  lookForNatural();
}
