import { useEffect } from 'react';

import { useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';

import { daysWith, missingDays } from '../logic/habits';
import { useHabitsStore } from '../store/habitsStore';

/**
 * Ticks off habits set to auto-complete: a day with a Talos workout or a Peppers dose counts as
 * done. Only adds days, so a manual tick is never undone. Fetches nothing unless a habit uses it.
 */
export function useHabitAutoSync() {
  const habits = useHabitsStore((s) => s.habits);
  const mark = useHabitsStore((s) => s.mark);
  const wantsLift = habits.some((h) => h.auto === 'lift');
  const wantsPeppers = habits.some((h) => h.auto === 'peppers');
  const lift = useLift({ enabled: wantsLift });
  const peppers = usePeppers({ enabled: wantsPeppers });

  useEffect(() => {
    const liftDays = lift.data ? daysWith(lift.data.map((w) => w.startedAt)) : null;
    const doseDays = peppers.data
      ? daysWith(peppers.data.filter((e) => e.domain === 'doses').map((e) => e.occurredAt))
      : null;
    for (const habit of habits) {
      const days = habit.auto === 'lift' ? liftDays : habit.auto === 'peppers' ? doseDays : null;
      if (!days) continue;
      const missing = missingDays(habit, days);
      if (missing.length > 0) mark(habit.id, missing);
    }
  }, [habits, lift.data, peppers.data, mark]);
}
