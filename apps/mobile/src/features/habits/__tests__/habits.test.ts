import {
  bestStreak,
  completionRate,
  dayKey,
  daysWith,
  heatmapWeeks,
  lastDays,
  markDays,
  missingDays,
  streak,
  todayProgress,
  toggleDay,
  type Habit,
} from '../logic/habits';

const today = new Date(2026, 11, 13, 15);
const habit = (done: string[]): Habit => ({ id: 'h', name: 'Read', done, createdAt: 0 });

test('dayKey uses local dates', () => {
  expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
});

describe('streak', () => {
  it('counts days in a row ending today', () => {
    expect(streak(habit(['2026-12-11', '2026-12-12', '2026-12-13']), today)).toBe(3);
  });
  it('keeps yesterday’s streak until today is over', () => {
    expect(streak(habit(['2026-12-11', '2026-12-12']), today)).toBe(2);
  });
  it('breaks on a missed day', () => {
    expect(streak(habit(['2026-12-10', '2026-12-13']), today)).toBe(1);
    expect(streak(habit([]), today)).toBe(0);
  });
});

test('toggleDay adds and removes a day', () => {
  const on = toggleDay(habit([]), today);
  expect(on.done).toEqual(['2026-12-13']);
  expect(toggleDay(on, today).done).toEqual([]);
});

test('lastDays ends today', () => {
  const days = lastDays(3, today).map(dayKey);
  expect(days).toEqual(['2026-12-11', '2026-12-12', '2026-12-13']);
});

test('todayProgress', () => {
  expect(todayProgress([habit(['2026-12-13']), habit([])], today)).toEqual({ done: 1, total: 2 });
});

describe('auto-complete', () => {
  it('finds local days with activity and only adds what is missing', () => {
    const days = daysWith([
      new Date(2026, 11, 12, 9).toISOString(),
      new Date(2026, 11, 12, 18).toISOString(),
      null,
      new Date(2026, 11, 13, 7).toISOString(),
    ]);
    expect([...days].sort()).toEqual(['2026-12-12', '2026-12-13']);
    const h = habit(['2026-12-12']);
    expect(missingDays(h, days)).toEqual(['2026-12-13']);
    expect(markDays(h, ['2026-12-13', '2026-12-12']).done).toEqual(['2026-12-12', '2026-12-13']);
  });
});

test('bestStreak finds the longest run', () => {
  expect(
    bestStreak(habit(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-05'])),
  ).toBe(4);
  expect(bestStreak(habit([]))).toBe(0);
});

test('completionRate over the last days', () => {
  expect(completionRate(habit(['2026-12-12', '2026-12-13']), 4, today)).toBe(0.5);
});

test('heatmapWeeks ends on today, Sunday first, future days empty', () => {
  const grid = heatmapWeeks(2, today); // Sunday Dec 13
  expect(grid).toHaveLength(2);
  expect(grid[0]![0]!.getDay()).toBe(0);
  expect(dayKey(grid[1]![0]!)).toBe('2026-12-13');
  expect(grid[1]![1]).toBeNull();
});
