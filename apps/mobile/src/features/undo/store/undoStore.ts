import { create } from 'zustand';

type Pending = { key: number; label: string; restore: () => void };

type UndoState = {
  pending: Pending | null;
  /** Offers Undo for the last delete. A newer delete replaces the offer. */
  offer: (label: string, restore: () => void) => void;
  /** Runs the restore at most once, however many times it's tapped. */
  undo: () => void;
  dismiss: () => void;
};

let next = 0;

/** Not persisted: an offer only lasts a few seconds and never outlives the app or a sign-out. */
export const useUndoStore = create<UndoState>()((set, get) => ({
  pending: null,
  offer: (label, restore) => set({ pending: { key: ++next, label, restore } }),
  undo: () => {
    const pending = get().pending;
    if (!pending) return;
    set({ pending: null });
    pending.restore();
  },
  dismiss: () => set({ pending: null }),
}));

/** Shorthand for screens: `offerUndo('Task deleted', () => restore(task, index))`. */
export function offerUndo(label: string, restore: () => void): void {
  useUndoStore.getState().offer(label, restore);
}
