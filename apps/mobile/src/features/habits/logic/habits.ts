export type Habit = {
  id: string;
  name: string;
  /** Local dates it was done, as YYYY-MM-DD. */
  done: string[];
  createdAt: number;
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
