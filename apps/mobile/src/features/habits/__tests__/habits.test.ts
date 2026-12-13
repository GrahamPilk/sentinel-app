import { dayKey, lastDays, streak, todayProgress, toggleDay, type Habit } from '../logic/habits';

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
