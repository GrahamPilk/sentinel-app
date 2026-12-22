import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_MODEL } from '../logic/elevenLabs';

type VoiceSettings = { on: boolean; voiceId: string; voiceName: string; model: string };
type VoiceState = VoiceSettings & {
  /** Why Nyx is on the iPhone's voice right now, when hers can't answer. Not saved. */
  problem: string | null;
  /** Don't ask ElevenLabs again before this time. Not saved. */
  restUntil: number;
  /** Changes the voice, which also gives ElevenLabs a fresh chance. */
  set: (patch: Partial<VoiceSettings>) => void;
  retry: () => void;
  failed: (problem: string, restUntil: number) => void;
};

/** Which ElevenLabs voice Nyx uses. The key is not here: it's in the keychain (api/voiceKey). */
export const useVoiceStore = create<VoiceState>()(
  persist(
    (set) => ({
      on: false,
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
      partialize: ({ on, voiceId, voiceName, model }) => ({ on, voiceId, voiceName, model }),
    },
  ),
);
