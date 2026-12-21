import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { offerUndo, reinsert } from '@/features/undo';

import {
  DEFAULT_HOME,
  nextSize,
  normalizeHome,
  WIDGET_BY_KIND,
  type HomeItem,
  type WidgetKind,
} from '../logic/widgets';

type HomeState = {
  items: HomeItem[];
  editing: boolean;
  setEditing: (on: boolean) => void;
  add: (kind: WidgetKind) => void;
  remove: (id: string) => void;
  /** Puts a removed widget back where it was (undo); never twice. */
  restore: (item: HomeItem, index: number) => void;
  resize: (id: string) => void;
  reorder: (ids: string[]) => void;
  reset: () => void;
};

export const useHomeStore = create<HomeState>()(
  persist(
    (set) => ({
      items: DEFAULT_HOME,
      editing: false,
      setEditing: (editing) => set({ editing }),
      add: (kind) =>
        set((s) => {
          if (s.items.some((i) => i.kind === kind)) return s;
          const info = WIDGET_BY_KIND.get(kind);
          if (!info) return s;
          // New widgets land at the top, where you'll see them.
          return {
            items: [
              { id: kind, kind, size: info.sizes.includes('wide') ? 'wide' : info.sizes[0]! },
              ...s.items,
            ],
          };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      restore: (item, index) => set((s) => ({ items: reinsert(s.items, item, index) })),
      resize: (id) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, size: nextSize(i.kind, i.size) } : i)),
        })),
      reorder: (ids) =>
        set((s) => {
          const byId = new Map(s.items.map((i) => [i.id, i]));
          return { items: ids.map((id) => byId.get(id)).filter((i): i is HomeItem => !!i) };
        }),
      reset: () => set({ items: DEFAULT_HOME }),
    }),
    {
      name: 'sentinel.home',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ items: s.items }),
      merge: (stored, current) => {
        const items = (stored as Partial<HomeState> | undefined)?.items;
        return { ...current, items: items ? normalizeHome(items) : DEFAULT_HOME };
      },
    },
  ),
);

/** Takes a widget off Today and offers Undo for a few seconds. */
export function removeWidget(id: string): void {
  const { items, remove, restore } = useHomeStore.getState();
  const index = items.findIndex((i) => i.id === id);
  const item = items[index];
  if (!item) return;
  remove(id);
  offerUndo('Widget removed', () => restore(item, index));
}
