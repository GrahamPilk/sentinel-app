import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { offerUndo, reinsert } from '@/features/undo';

import { cleanTitle, type Task } from '../logic/tasks';

type TasksState = {
  tasks: Task[];
  add: (title: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  /** Puts a deleted task back at its old place (undo); never twice. */
  restore: (task: Task, index: number) => void;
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
      restore: (task, index) => set((s) => ({ tasks: reinsert(s.tasks, task, index) })),
      clearDone: () => set((s) => ({ tasks: s.tasks.filter((t) => !t.done) })),
    }),
    { name: 'sentinel.tasks', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Deletes a task and offers Undo for a few seconds. */
export function deleteTask(id: string): void {
  const { tasks, remove, restore } = useTasksStore.getState();
  const index = tasks.findIndex((t) => t.id === id);
  const task = tasks[index];
  if (!task) return;
  remove(id);
  offerUndo('Task deleted', () => restore(task, index));
}
