import { ActivityHeatmap } from '@/design-system';

import { dayKey, type Habit } from '../logic/habits';

/** One habit's history as a GitHub-style grid, mint on the days it was done. */
export function HabitHeatmap({ habit }: { habit: Habit }) {
  const done = new Set(habit.done);
  return (
    <ActivityHeatmap
      levelFor={(date) => (done.has(dayKey(date)) ? 1 : 0)}
      accessibilityLabel={`${habit.name}: done ${habit.done.length} days in total`}
    />
  );
}
