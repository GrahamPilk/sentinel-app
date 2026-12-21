/**
 * Puts a deleted item back where it was. Does nothing if it's already there, so a second undo
 * (a double tap, or undo after it was re-added) never makes a duplicate.
 */
export function reinsert<T extends { id: string }>(
  list: readonly T[],
  item: T,
  index: number,
): T[] {
  if (list.some((x) => x.id === item.id)) return [...list];
  const at = Math.max(0, Math.min(index, list.length));
  return [...list.slice(0, at), item, ...list.slice(at)];
}

/** How long the Undo bar stays up. */
export const UNDO_MS = 5_000;
