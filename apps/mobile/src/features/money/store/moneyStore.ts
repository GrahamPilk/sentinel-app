import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { MoneyGoal } from '../logic/goals';

type MoneyState = {
  goals: MoneyGoal[];
  add: (goal: { project: string; title: string; target: number }) => boolean;
  /** Adds money saved toward a goal; a negative amount takes some back. */
  deposit: (id: string, amount: number) => void;
  remove: (id: string) => void;
};

const clean = (raw: string, max: number) => raw.trim().replace(/\s+/g, ' ').slice(0, max);

/** Money goals stay on this phone. */
export const useMoneyStore = create<MoneyState>()(
  persist(
    (set) => ({
      goals: [],
      add: ({ project, title, target }) => {
        const name = clean(title, 60);
        if (!name || !(target > 0)) return false;
        set((s) => ({
          goals: [
            ...s.goals,
            {
              id: randomUUID(),
              project: clean(project, 40) || 'Personal',
              title: name,
              target: Math.round(target),
              saved: 0,
              createdAt: Date.now(),
            },
          ],
        }));
        return true;
      },
      deposit: (id, amount) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === id ? { ...g, saved: Math.max(0, g.saved + Math.round(amount)) } : g,
          ),
        })),
      remove: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
    }),
    { name: 'sentinel.money', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
