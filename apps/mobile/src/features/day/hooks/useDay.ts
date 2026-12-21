import { useHabitsStore } from '@/features/habits';
import { useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';
import { useTasksStore } from '@/features/tasks';

import { dayTally, weekRecap, type DayInputs } from '../logic/day';

function useDayInputs(): DayInputs {
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const lift = useLift();
  const peppers = usePeppers();
  return { tasks, habits, workouts: lift.data ?? [], peppers: peppers.data ?? [] };
}

/** Today's constellation: what's done, and how much was on the plate. */
export function useDayTally() {
  return dayTally(useDayInputs());
}

export function useWeekRecap() {
  return weekRecap(useDayInputs());
}
