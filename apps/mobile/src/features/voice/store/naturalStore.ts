import { create } from 'zustand';

type NaturalState = {
  /** Whether the natural voice is on this phone. Null until someone looked. */
  installed: boolean | null;
  step: 'idle' | 'downloading' | 'starting';
  /** How much of the download is here, 0 to 1. */
  progress: number;
  problem: string | null;
};

/** Where the natural voice's download is at. Not saved: the files on the phone say what's there. */
export const useNaturalStore = create<NaturalState>()(() => ({
  installed: null,
  step: 'idle',
  progress: 0,
  problem: null,
}));
