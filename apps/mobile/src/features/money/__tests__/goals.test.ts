import { byProject, formatMoney, parseAmount, progress, type MoneyGoal } from '../logic/goals';

const goal = (project: string, saved: number, target: number, createdAt: number): MoneyGoal => ({
  id: `${project}${createdAt}`,
  project,
  title: 'x',
  saved,
  target,
  createdAt,
});

test('progress is clamped to 0..1', () => {
  expect(progress({ saved: 50, target: 200 })).toBe(0.25);
  expect(progress({ saved: 300, target: 200 })).toBe(1);
  expect(progress({ saved: 5, target: 0 })).toBe(0);
});

test('formatMoney stays short', () => {
  expect(formatMoney(950)).toBe('$950');
  expect(formatMoney(2500)).toBe('$2,500');
  expect(formatMoney(12_500)).toBe('$12.5k');
  expect(formatMoney(20_000)).toBe('$20k');
  expect(formatMoney(250_000)).toBe('$250k');
});

test('parseAmount reads dollars and k', () => {
  expect(parseAmount('$2,500')).toBe(2500);
  expect(parseAmount('2.5k')).toBe(2500);
  expect(parseAmount('-200')).toBe(-200);
  expect(parseAmount('lots')).toBeNull();
});

test('byProject groups in first-used order with totals', () => {
  const groups = byProject([
    goal('House', 100, 1000, 2),
    goal('Sentinel', 50, 500, 1),
    goal('Sentinel', 25, 100, 3),
  ]);
  expect(groups.map((g) => g.project)).toEqual(['Sentinel', 'House']);
  expect(groups[0]).toMatchObject({ saved: 75, target: 600 });
});
