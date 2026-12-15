import { startsIn, useUpcomingEvents } from '@/features/calendar';
import { isOnline, useDevices } from '@/features/code';
import { todayProgress, useHabitsStore } from '@/features/habits';
import { formatSleep, useHealth } from '@/features/health';
import { useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';
import { taskCounts, useTasksStore } from '@/features/tasks';
import { useWeather, describeWeather, formatTemp } from '@/features/weather';

import { daysSince, type NyxSignals } from '../logic/nyxLine';

/**
 * Everything Nyx can see right now, from the products and widgets on this phone. Products that
 * aren't connected come back as null, so she never comments on data she doesn't have.
 */
export function useTodaySignals() {
  const now = new Date();
  const devices = useDevices();
  const lift = useLift();
  const peppers = usePeppers();
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const events = useUpcomingEvents(2);
  const weather = useWeather();
  const health = useHealth();

  const pcs = devices.data ?? [];
  const liftSummary = lift.connected !== false ? lift.summary : null;
  const peppersSummary = peppers.connected === true ? peppers.summary : null;
  const next = events.data?.find((e) => !e.allDay && e.start.getTime() >= now.getTime() - 60_000);
  const minutesToNext = next ? Math.round((next.start.getTime() - now.getTime()) / 60_000) : null;
  const habitProgress = todayProgress(habits, now);
  const counts = taskCounts(tasks, now);

  const signals: NyxSignals = {
    now,
    pcsOnline: pcs.filter((d) => isOnline(d, now)).length,
    daysSinceWorkout: liftSummary ? daysSince(liftSummary.last?.startedAt, now) : null,
    workoutsThisWeek: liftSummary?.workoutsThisWeek ?? null,
    peppersToday: peppersSummary?.today ?? null,
    habitsLeft: habits.length ? habitProgress.total - habitProgress.done : null,
    tasksOpen: counts.open,
    nextEventIn: minutesToNext !== null && minutesToNext <= 120 ? minutesToNext : null,
    nextEventTitle: next?.title ?? null,
  };

  /** Plain facts for Nyx's brain, one per line. Only what's on this phone, nothing secret. */
  const facts: string[] = [
    `Local time: ${now.toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}`,
  ];
  if (weather.data) {
    const w = weather.data;
    facts.push(
      `Weather${w.place ? ` in ${w.place}` : ''}: ${formatTemp(w.current.temp)}, ${describeWeather(w.current.code).label.toLowerCase()}`,
    );
  }
  if (health.summary) {
    const { today, readiness } = health.summary;
    const parts = [
      today.sleepMinutes !== null ? `slept ${formatSleep(today.sleepMinutes)}` : null,
      today.steps !== null ? `${today.steps} steps so far` : null,
      readiness.score !== null ? `readiness ${readiness.score}/100 (${readiness.label})` : null,
    ].filter(Boolean);
    if (parts.length) facts.push(`Health: ${parts.join(', ')}`);
  }
  if (pcs.length)
    facts.push(`PCs running Sentinel Code: ${signals.pcsOnline} of ${pcs.length} online`);
  if (liftSummary) {
    facts.push(
      `Talos Lift: ${liftSummary.workoutsThisWeek} workouts this week, ${liftSummary.weekStreak}-week streak` +
        (liftSummary.last
          ? `, last "${liftSummary.last.name}" ${signals.daysSinceWorkout ?? 0} days ago`
          : ''),
    );
  }
  if (peppersSummary) facts.push(`Peppers: ${peppersSummary.today} entries today`);
  if (habits.length) {
    facts.push(
      `Habits today: ${habitProgress.done} of ${habitProgress.total} done (${habits.map((h) => h.name).join(', ')})`,
    );
  }
  const open = tasks.filter((t) => !t.done).slice(0, 8);
  if (open.length) facts.push(`Open tasks: ${open.map((t) => t.title).join('; ')}`);
  const nextEvents = (events.data ?? []).slice(0, 4);
  if (nextEvents.length) {
    facts.push(`Calendar: ${nextEvents.map((e) => `${e.title} (${startsIn(e, now)})`).join('; ')}`);
  }

  return { signals, facts };
}
