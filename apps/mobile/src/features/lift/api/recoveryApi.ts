import { supabase } from '@/lib/supabase';

import type { WorkedSet } from '../logic/recovery';

type Row = {
  completed_at: string | null;
  set_type: string;
  workout_exercises: {
    exercises: { primary_muscles: string[] | null; secondary_muscles: string[] | null } | null;
  } | null;
};

/** Completed sets from the last four days, with the muscles their exercise works. */
export async function fetchRecentSets(userId: string): Promise<WorkedSet[]> {
  const since = new Date(Date.now() - 4 * 24 * 60 * 60_000).toISOString();
  const { data, error } = await supabase
    .schema('lift')
    .from('workout_sets')
    .select(
      'completed_at, set_type, workout_exercises!workout_sets_exercise_owner_fk(exercises(primary_muscles, secondary_muscles))',
    )
    .eq('owner_id', userId)
    .gte('completed_at', since)
    .limit(2000);
  if (error) throw error;
  return ((data ?? []) as unknown as Row[]).flatMap((row) => {
    const exercise = row.workout_exercises?.exercises;
    if (!row.completed_at || !exercise) return [];
    return [
      {
        completedAt: row.completed_at,
        setType: row.set_type,
        primary: exercise.primary_muscles ?? [],
        secondary: exercise.secondary_muscles ?? [],
      },
    ];
  });
}
