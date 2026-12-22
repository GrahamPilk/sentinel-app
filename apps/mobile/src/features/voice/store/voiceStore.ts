import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_MODEL } from '../logic/elevenLabs';
import { DEFAULT_NATURAL, type NaturalVoice } from '../logic/naturalVoices';

/** The iPhone's own voice, the natural one that runs on the phone, or the person's ElevenLabs. */
export type VoiceSource = 'phone' | 'natural' | 'elevenlabs';
type VoiceSettings = {
  source: VoiceSource;
  natural: NaturalVoice;
  voiceId: string;
  voiceName: string;
  model: string;
};
type VoiceState = VoiceSettings & {
  /** Why Nyx is on the iPhone's voice right now, when the chosen one can't speak. Not saved. */
  problem: string | null;
  /** Don't try the chosen voice again before this time. Not saved. */
  restUntil: number;
  /** Changes the voice, which also gives it a fresh chance. */
  set: (patch: Partial<VoiceSettings>) => void;
  retry: () => void;
  failed: (problem: string, restUntil: number) => void;
};

/** Which voice Nyx uses. The ElevenLabs key is not here: it's in the keychain (api/voiceKey). */
export const useVoiceStore = create<VoiceState>()(
  persist(
    (set) => ({
      source: 'phone',
      natural: DEFAULT_NATURAL,
      voiceId: '',
      voiceName: '',
      model: DEFAULT_MODEL,
      problem: null,
      restUntil: 0,
      set: (patch) => set({ ...patch, problem: null, restUntil: 0 }),
      retry: () => set({ problem: null, restUntil: 0 }),
      failed: (problem, restUntil) => set({ problem, restUntil }),
    }),
    {
      name: 'sentinel.voice',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ source, natural, voiceId, voiceName, model }) => ({
        source,
        natural,
        voiceId,
        voiceName,
        model,
      }),
    },
  ),
);
