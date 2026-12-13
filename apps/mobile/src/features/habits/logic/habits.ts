/** Where a habit can tick itself off from: a Talos workout or a Peppers dose that day. */
export type HabitAuto = 'lift' | 'peppers';

export type Habit = {
  id: string;
  name: string;
  /** Local dates it was done, as YYYY-MM-DD. */
  done: string[];
  createdAt: number;
  auto?: HabitAuto;
};

export const AUTO_LABEL: Record<HabitAuto, string> = {
  lift: 'Talos workout',
  peppers: 'Peppers dose',
};

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isDoneOn(habit: Habit, date: Date): boolean {
  return habit.done.includes(dayKey(date));
}

/** Days in a row up to today; a habit not done yet today keeps yesterday's streak. */
export function streak(habit: Habit, today: Date = new Date()): number {
  const days = new Set(habit.done);
  let cursor = days.has(dayKey(today)) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** The last `count` days, oldest first, ending today. */
export function lastDays(count: number, today: Date = new Date()): Date[] {
  return Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));
}

export function toggleDay(habit: Habit, date: Date): Habit {
  const key = dayKey(date);
  const done = habit.done.includes(key)
    ? habit.done.filter((d) => d !== key)
    : [...habit.done, key].sort();
  // A year is plenty for streaks and the week view.
  return { ...habit, done: done.slice(-366) };
}

export function todayProgress(habits: Habit[], today: Date = new Date()) {
  return { done: habits.filter((h) => isDoneOn(h, today)).length, total: habits.length };
}

/** Local days (YYYY-MM-DD) that have at least one of these timestamps. */
export function daysWith(times: readonly (string | null)[]): Set<string> {
  const days = new Set<string>();
  for (const t of times) if (t) days.add(dayKey(new Date(t)));
  return days;
}

/** Days from `days` the habit doesn't have yet, so syncing only ever adds. */
export function missingDays(habit: Habit, days: Set<string>): string[] {
  const have = new Set(habit.done);
  return [...days].filter((d) => !have.has(d)).sort();
}

export function markDays(habit: Habit, keys: readonly string[]): Habit {
  if (keys.length === 0) return habit;
  return { ...habit, done: [...new Set([...habit.done, ...keys])].sort().slice(-366) };
}

/** The longest run of days in a row, ever. */
export function bestStreak(habit: Habit): number {
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of [...habit.done].sort()) {
    const date = new Date(`${key}T12:00`);
    run = prev && dayKey(addDays(prev, 1)) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** Share of the last `count` days that were done, 0 to 1. */
export function completionRate(habit: Habit, count: number, today: Date = new Date()): number {
  const done = new Set(habit.done);
  return lastDays(count, today).filter((d) => done.has(dayKey(d))).length / count;
}

/**
 * A GitHub-style grid: `weeks` columns, Sunday to Saturday, the last column holding today.
 * Days after today are null.
 */
export function heatmapWeeks(weeks: number, today: Date = new Date()): (Date | null)[][] {
  const end = new Date(today);
  end.setHours(12, 0, 0, 0);
  const firstSunday = addDays(end, -end.getDay() - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(firstSunday, w * 7 + d);
      return date.getTime() > end.getTime() ? null : date;
    }),
  );
}
