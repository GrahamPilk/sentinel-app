import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { cleanTitle, type Task } from '../logic/tasks';

type TasksState = {
  tasks: Task[];
  add: (title: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clearDone: () => void;
};

/** Tasks live on this phone in v2 (no server table yet). */
export const useTasksStore = create<TasksState>()(
  persist(
    (set) => ({
      tasks: [],
      add: (raw) => {
        const title = cleanTitle(raw);
        if (!title) return false;
        set((s) => ({
          tasks: [
            ...s.tasks,
            { id: randomUUID(), title, done: false, createdAt: Date.now(), doneAt: null },
          ],
        }));
        return true;
      },
      toggle: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, done: !t.done, doneAt: t.done ? null : Date.now() } : t,
          ),
        })),
      remove: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      clearDone: () => set((s) => ({ tasks: s.tasks.filter((t) => !t.done) })),
    }),
    { name: 'sentinel.tasks', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
