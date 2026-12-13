import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { KEEP_MESSAGES, type NyxMessage, type NyxRole } from '../logic/conversation';

export type NyxMode = 'chat' | 'voice';

type NyxState = {
  messages: NyxMessage[];
  /** The side of the Today toggle you used last. */
  mode: NyxMode;
  /** Read replies out loud in chat too, not only in voice. */
  speakInChat: boolean;
  setMode: (mode: NyxMode) => void;
  setSpeakInChat: (on: boolean) => void;
  append: (role: NyxRole, text: string, failed?: boolean) => NyxMessage;
  clear: () => void;
};

/** The phone conversation stays on the phone. */
export const useNyxStore = create<NyxState>()(
  persist(
    (set) => ({
      messages: [],
      mode: 'chat',
      speakInChat: false,
      setMode: (mode) => set({ mode }),
      setSpeakInChat: (speakInChat) => set({ speakInChat }),
      append: (role, text, failed) => {
        const message: NyxMessage = {
          id: randomUUID(),
          role,
          text,
          at: Date.now(),
          ...(failed ? { failed } : {}),
        };
        set((s) => ({ messages: [...s.messages, message].slice(-KEEP_MESSAGES) }));
        return message;
      },
      clear: () => set({ messages: [] }),
    }),
    { name: 'sentinel.nyx', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
