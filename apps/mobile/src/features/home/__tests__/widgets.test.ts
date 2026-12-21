import { packGrid } from '@/design-system/utils/gridPack';

import { DEFAULT_HOME, nextSize, normalizeHome, SIZE_SPAN } from '../logic/widgets';

test('resizing cycles through the sizes a widget allows', () => {
  expect(nextSize('tasks', 'small')).toBe('wide');
  expect(nextSize('tasks', 'wide')).toBe('large');
  expect(nextSize('tasks', 'large')).toBe('small');
  expect(nextSize('nyx', 'strip')).toBe('wide');
  expect(nextSize('nyx', 'wide')).toBe('strip');
});

test('normalizeHome drops unknown and repeated widgets and fixes sizes', () => {
  expect(
    normalizeHome([
      { id: 'x', kind: 'habits', size: 'small' },
      { id: 'y', kind: 'habits', size: 'wide' },
      { id: 'z', kind: 'nope' as never, size: 'small' },
    ]),
  ).toEqual([{ id: 'habits', kind: 'habits', size: 'wide' }]);
});

test('the default Today packs into a tidy grid', () => {
  const { placed, rows } = packGrid(
    DEFAULT_HOME.map((i) => SIZE_SPAN[i.size]),
    2,
  );
  expect(placed.map((p) => [p.col, p.row])).toEqual([
    [0, 0],
    [0, 1],
    [0, 3],
    [1, 3],
    [0, 5],
    [0, 7],
  ]);
  expect(rows).toBe(9);
});

describe('Money mode is parked', () => {
  it('drops a saved Goals widget and never offers it', () => {
    const { normalizeHome: normalize, WIDGETS: all } = jest.requireActual('../logic/widgets');
    expect(normalize([{ id: 'money', kind: 'money', size: 'wide' }])).toEqual([]);
    expect(
      all.some((w: { kind: string; moneyMode?: boolean }) => w.kind === 'money' && w.moneyMode),
    ).toBe(true);
  });
});
