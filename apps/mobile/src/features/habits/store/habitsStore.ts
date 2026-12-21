import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { offerUndo, reinsert } from '@/features/undo';

import { markDays, toggleDay, type Habit, type HabitAuto } from '../logic/habits';

type HabitsState = {
  habits: Habit[];
  add: (name: string) => boolean;
  toggle: (id: string, date: Date) => void;
  remove: (id: string) => void;
  /** Puts a deleted habit back, history and all (undo); never twice. */
  restore: (habit: Habit, index: number) => void;
  setAuto: (id: string, auto: HabitAuto | null) => void;
  /** Adds days found by auto-complete; never removes any. */
  mark: (id: string, keys: readonly string[]) => void;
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
      restore: (habit, index) => set((s) => ({ habits: reinsert(s.habits, habit, index) })),
      setAuto: (id, auto) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const { auto: _old, ...rest } = h;
            return auto ? { ...rest, auto } : rest;
          }),
        })),
      mark: (id, keys) =>
        set((s) => ({ habits: s.habits.map((h) => (h.id === id ? markDays(h, keys) : h)) })),
    }),
    { name: 'sentinel.habits', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Deletes a habit and offers Undo for a few seconds; undo brings its history back too. */
export function deleteHabit(id: string): void {
  const { habits, remove, restore } = useHabitsStore.getState();
  const index = habits.findIndex((h) => h.id === id);
  const habit = habits[index];
  if (!habit) return;
  remove(id);
  offerUndo('Habit deleted', () => restore(habit, index));
}
