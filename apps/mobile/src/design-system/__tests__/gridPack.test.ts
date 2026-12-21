import { moveItem, packGrid } from '../utils/gridPack';

test('a small item fills the gap beside an earlier small one', () => {
  const { placed } = packGrid(
    [
      { w: 1, h: 1 },
      { w: 2, h: 1 },
      { w: 1, h: 1 },
    ],
    2,
  );
  expect(placed).toEqual([
    { col: 0, row: 0, w: 1, h: 1 },
    { col: 0, row: 1, w: 2, h: 1 },
    { col: 1, row: 0, w: 1, h: 1 },
  ]);
});

test('large items take two rows', () => {
  const { placed, rows } = packGrid(
    [
      { w: 2, h: 2 },
      { w: 1, h: 1 },
    ],
    2,
  );
  expect(placed[1]).toEqual({ col: 0, row: 2, w: 1, h: 1 });
  expect(rows).toBe(3);
});

test('spans wider than the grid are clamped', () => {
  expect(packGrid([{ w: 3, h: 1 }], 2).placed[0]).toEqual({ col: 0, row: 0, w: 2, h: 1 });
});

test('moveItem', () => {
  expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
  expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
});
