import { startOfWeek } from '@/lib/time';

export type LiftWorkout = { id: string; name: string; startedAt: string; endedAt: string | null };

export type LiftSummary = {
  workoutsThisWeek: number;
  minutesThisWeek: number;
  /** Weeks in a row, ending this week or last, with at least one finished workout. */
  weekStreak: number;
  last: LiftWorkout | null;
};

const WEEK_MS = 7 * 24 * 60 * 60_000;

function minutes(workout: LiftWorkout): number {
  if (!workout.endedAt) return 0;
  const ms = new Date(workout.endedAt).getTime() - new Date(workout.startedAt).getTime();
  return ms > 0 ? Math.round(ms / 60_000) : 0;
}

/** Only finished workouts count. A workout still running is not a session yet. */
export function summarizeLift(workouts: LiftWorkout[], now: Date = new Date()): LiftSummary {
  const done = workouts
    .filter((w) => w.endedAt !== null)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const weekStart = startOfWeek(now).getTime();
  const thisWeek = done.filter((w) => new Date(w.startedAt).getTime() >= weekStart);

  const weeks = new Set(
    done.map((w) =>
      // Round, not floor: a week with a daylight-saving change is an hour short or long.
      Math.round((weekStart - startOfWeek(new Date(w.startedAt)).getTime()) / WEEK_MS),
    ),
  );
  // A streak survives a week that hasn't been trained yet, until that week is over.
  let offset = weeks.has(0) ? 0 : 1;
  let streak = 0;
  while (weeks.has(offset)) {
    streak += 1;
    offset += 1;
  }

  return {
    workoutsThisWeek: thisWeek.length,
    minutesThisWeek: thisWeek.reduce((sum, w) => sum + minutes(w), 0),
    weekStreak: streak,
    last: done[0] ?? null,
  };
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total}m`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** Minutes trained per local day (finished workouts), keyed by Date.toDateString(). */
export function minutesByDay(workouts: readonly LiftWorkout[]): Map<string, number> {
  const days = new Map<string, number>();
  for (const w of workouts) {
    if (!w.endedAt) continue;
    const key = new Date(w.startedAt).toDateString();
    days.set(key, (days.get(key) ?? 0) + Math.max(1, minutes(w)));
  }
  return days;
}

/** Heatmap shade for a day: 1 a short session, 2 a normal one (40m+), 3 a long one (75m+). */
export function trainingLevel(minutesThatDay: number | undefined): number {
  if (!minutesThatDay) return 0;
  if (minutesThatDay >= 75) return 3;
  if (minutesThatDay >= 40) return 2;
  return 1;
}
