import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { toggleDay, type Habit } from '../logic/habits';

type HabitsState = {
  habits: Habit[];
  add: (name: string) => boolean;
  toggle: (id: string, date: Date) => void;
  remove: (id: string) => void;
};

export const useHabitsStore = create<HabitsState>()(
  persist(
    (set) => ({
      habits: [],
      add: (raw) => {
        const name = raw.trim().replace(/\s+/g, ' ').slice(0, 60);
        if (!name) return false;
        set((s) => ({
          habits: [...s.habits, { id: randomUUID(), name, done: [], createdAt: Date.now() }],
        }));
        return true;
      },
      toggle: (id, date) =>
        set((s) => ({ habits: s.habits.map((h) => (h.id === id ? toggleDay(h, date) : h)) })),
      remove: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
    }),
    { name: 'sentinel.habits', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
