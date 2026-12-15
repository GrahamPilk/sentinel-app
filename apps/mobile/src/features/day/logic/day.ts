import type { Habit } from '@/features/habits';
import type { LiftWorkout } from '@/features/lift';
import type { Task } from '@/features/tasks';

/** One thing done today: each lights a point on the planet. */
export type DoneItem = {
  key: string;
  label: string;
  source: 'task' | 'habit' | 'lift' | 'peppers';
};

export type DayInputs = {
  tasks: readonly Task[];
  habits: readonly Habit[];
  workouts: readonly LiftWorkout[];
  /** Peppers entries with their time; only doses count. */
  peppers: readonly { domain: string; occurredAt: string | null }[];
  now?: Date;
};

const DAY = 24 * 60 * 60_000;

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Local days since 1970: the constellation's seed, so each day draws its own shape. */
export function daySeed(date: Date): number {
  const d = startOfDay(date);
  return Math.round((d.getTime() - d.getTimezoneOffset() * 60_000) / DAY);
}

function localKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Everything done between `from` and `to`, across tasks, habits, Talos and Peppers. */
export function doneBetween(inputs: DayInputs, from: Date, to: Date): DoneItem[] {
  const a = from.getTime();
  const b = to.getTime();
  const items: DoneItem[] = [];
  for (const t of inputs.tasks) {
    if (t.done && t.doneAt !== null && t.doneAt >= a && t.doneAt < b) {
      items.push({ key: `t:${t.id}`, label: t.title, source: 'task' });
    }
  }
  for (let day = startOfDay(from); day.getTime() < b; day = new Date(day.getTime() + DAY)) {
    const key = localKey(day);
    for (const h of inputs.habits) {
      if (h.done.includes(key))
        items.push({ key: `h:${h.id}:${key}`, label: h.name, source: 'habit' });
    }
  }
  for (const w of inputs.workouts) {
    const at = new Date(w.startedAt).getTime();
    if (at >= a && at < b) items.push({ key: `w:${w.id}`, label: w.name, source: 'lift' });
  }
  for (const [i, e] of inputs.peppers.entries()) {
    if (e.domain !== 'doses' || !e.occurredAt) continue;
    const at = new Date(e.occurredAt).getTime();
    if (at >= a && at < b) items.push({ key: `p:${i}`, label: 'Peppers dose', source: 'peppers' });
  }
  return items;
}

export type DayTally = {
  done: DoneItem[];
  /** Done plus what's still open today: open tasks and habits not yet ticked. */
  planned: number;
  seed: number;
};

export function dayTally(inputs: DayInputs): DayTally {
  const now = inputs.now ?? new Date();
  const from = startOfDay(now);
  const done = doneBetween(inputs, from, new Date(from.getTime() + DAY));
  const key = localKey(now);
  const openTasks = inputs.tasks.filter((t) => !t.done).length;
  const openHabits = inputs.habits.filter((h) => !h.done.includes(key)).length;
  return { done, planned: done.length + openTasks + openHabits, seed: daySeed(now) };
}

export type WeekRecap = {
  from: Date;
  to: Date;
  tasksDone: number;
  habitRate: number;
  habitDays: number;
  workouts: number;
  workoutMinutes: number;
  doses: number;
  total: number;
  /** Things done on each of the 7 days, oldest first. */
  perDay: number[];
  bestDay: { date: Date; count: number } | null;
};

/** The last 7 days, today included. */
export function weekRecap(inputs: DayInputs): WeekRecap {
  const now = inputs.now ?? new Date();
  const to = new Date(startOfDay(now).getTime() + DAY);
  const from = new Date(to.getTime() - 7 * DAY);
  const all = doneBetween(inputs, from, to);
  const perDay = Array.from({ length: 7 }, (_, i) => {
    const s = new Date(from.getTime() + i * DAY);
    return doneBetween(inputs, s, new Date(s.getTime() + DAY)).length;
  });
  const best = perDay.reduce((bi, c, i) => (c > perDay[bi]! ? i : bi), 0);
  const habitSlots = inputs.habits.length * 7;
  const habitDays = all.filter((d) => d.source === 'habit').length;
  const workouts = inputs.workouts.filter((w) => {
    const at = new Date(w.startedAt).getTime();
    return at >= from.getTime() && at < to.getTime();
  });
  return {
    from,
    to,
    tasksDone: all.filter((d) => d.source === 'task').length,
    habitDays,
    habitRate: habitSlots ? Math.round((habitDays / habitSlots) * 100) : 0,
    workouts: workouts.length,
    workoutMinutes: workouts.reduce(
      (sum, w) =>
        sum +
        (w.endedAt
          ? Math.max(
              0,
              Math.round(
                (new Date(w.endedAt).getTime() - new Date(w.startedAt).getTime()) / 60_000,
              ),
            )
          : 0),
      0,
    ),
    doses: all.filter((d) => d.source === 'peppers').length,
    total: all.length,
    perDay,
    bestDay:
      perDay[best]! > 0
        ? { date: new Date(from.getTime() + best * DAY), count: perDay[best]! }
        : null,
  };
}
