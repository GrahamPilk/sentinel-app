import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  addToDock,
  DEFAULT_DOCK,
  normalizeDock,
  removeFromDock,
  type TabId,
} from '../logic/catalog';

type DockState = {
  dock: TabId[];
  /** The dock is jiggling: drag to reorder, tap minus to remove. Not saved. */
  editing: boolean;
  setEditing: (on: boolean) => void;
  add: (id: TabId) => void;
  remove: (id: TabId) => void;
  reorder: (ids: string[]) => void;
  reset: () => void;
};

export const useDockStore = create<DockState>()(
  persist(
    (set) => ({
      dock: DEFAULT_DOCK,
      editing: false,
      setEditing: (editing) => set({ editing }),
      add: (id) => set((s) => ({ dock: addToDock(s.dock, id) })),
      remove: (id) => set((s) => ({ dock: removeFromDock(s.dock, id) })),
      reorder: (ids) => set({ dock: normalizeDock(ids) }),
      reset: () => set({ dock: DEFAULT_DOCK }),
    }),
    {
      name: 'sentinel.dock',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ dock: s.dock }),
      merge: (stored, current) => ({
        ...current,
        dock: normalizeDock((stored as Partial<DockState> | undefined)?.dock ?? DEFAULT_DOCK),
      }),
    },
  ),
);
