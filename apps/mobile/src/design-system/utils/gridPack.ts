/** How many columns and rows a grid item covers. */
export type Span = { w: number; h: number };

export type Placed = { col: number; row: number; w: number; h: number };

/**
 * Packs items into a grid in order, each into the first free spot that fits, scanning rows top
 * to bottom and columns left to right. This is how a phone home screen fills: a small item
 * after a wide one moves up into a gap left beside an earlier small item.
 */
export function packGrid(spans: Span[], columns: number): { placed: Placed[]; rows: number } {
  const taken: boolean[][] = [];
  const isFree = (row: number, col: number, w: number, h: number) => {
    if (col + w > columns) return false;
    for (let r = row; r < row + h; r++) {
      for (let c = col; c < col + w; c++) if (taken[r]?.[c]) return false;
    }
    return true;
  };
  const take = (row: number, col: number, w: number, h: number) => {
    for (let r = row; r < row + h; r++) {
      taken[r] ??= [];
      for (let c = col; c < col + w; c++) taken[r]![c] = true;
    }
  };

  const placed = spans.map((span) => {
    const w = Math.min(Math.max(1, span.w), columns);
    const h = Math.max(1, span.h);
    for (let row = 0; ; row++) {
      for (let col = 0; col <= columns - w; col++) {
        if (isFree(row, col, w, h)) {
          take(row, col, w, h);
          return { col, row, w, h };
        }
      }
    }
  });
  return { placed, rows: taken.length };
}

/** Moves one item to a new index, returning a new array. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (item === undefined) return next;
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
  return next;
}
