import {
  formatMinutes,
  minutesByDay,
  summarizeLift,
  trainingLevel,
  type LiftWorkout,
} from '../logic/lift';

// Saturday 12 Dec 2026, local time; the week starts Monday 7 Dec.
const now = new Date(2026, 11, 12, 18, 0);
const at = (day: number, hour = 9) => new Date(2026, 11, day, hour, 0).toISOString();
const workout = (id: string, day: number, mins = 60, done = true): LiftWorkout => ({
  id,
  name: `Workout ${id}`,
  startedAt: at(day),
  endedAt: done ? new Date(new Date(at(day)).getTime() + mins * 60_000).toISOString() : null,
});

describe('summarizeLift', () => {
  it('counts finished workouts and minutes this week (from Monday)', () => {
    const summary = summarizeLift(
      [workout('a', 8, 45), workout('b', 11, 70), workout('c', 6), workout('live', 12, 0, false)],
      now,
    );
    expect(summary.workoutsThisWeek).toBe(2);
    expect(summary.minutesThisWeek).toBe(115);
    expect(summary.last?.id).toBe('b');
  });

  it('counts consecutive trained weeks, keeping the streak alive before this week is trained', () => {
    expect(
      summarizeLift([workout('a', 10), workout('b', 3), workout('c', 24 - 30)], now).weekStreak,
    ).toBe(3);
    expect(summarizeLift([workout('b', 3), workout('c', 1)], now).weekStreak).toBe(1);
    expect(summarizeLift([workout('old', 1 - 14)], now).weekStreak).toBe(0);
  });

  it('handles no workouts', () => {
    expect(summarizeLift([], now)).toEqual({
      workoutsThisWeek: 0,
      minutesThisWeek: 0,
      weekStreak: 0,
      last: null,
    });
  });
});

test('formatMinutes', () => {
  expect(formatMinutes(45)).toBe('45m');
  expect(formatMinutes(120)).toBe('2h');
  expect(formatMinutes(135)).toBe('2h 15m');
});

describe('training heatmap', () => {
  it('sums finished minutes per local day and shades by length', () => {
    const day = new Date(2026, 11, 10, 9);
    const at = (h: number, m: number) => new Date(2026, 11, 10, h, m).toISOString();
    const map = minutesByDay([
      { id: '1', name: 'Push', startedAt: day.toISOString(), endedAt: at(9, 50) },
      { id: '2', name: 'Run', startedAt: at(18, 0), endedAt: at(18, 30) },
      { id: '3', name: 'Live', startedAt: at(20, 0), endedAt: null },
    ]);
    expect(map.get(day.toDateString())).toBe(80);
    expect(trainingLevel(undefined)).toBe(0);
    expect(trainingLevel(20)).toBe(1);
    expect(trainingLevel(50)).toBe(2);
    expect(trainingLevel(80)).toBe(3);
  });
});
