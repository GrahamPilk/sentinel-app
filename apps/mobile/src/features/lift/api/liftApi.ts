import { supabase } from '@/lib/supabase';

import type { LiftWorkout } from '../logic/lift';

/** Half a year: the week, the streak, the recent list and the training heatmap. */
const LOOKBACK_DAYS = 182;

export async function fetchRecentWorkouts(userId: string): Promise<LiftWorkout[]> {
  const since = new Date(Date.now() - LOOKBACK_DAYS * 24 * 60 * 60_000).toISOString();
  const { data, error } = await supabase
    .schema('lift')
    .from('workouts')
    .select('id, name, started_at, ended_at')
    .eq('owner_id', userId)
    .gte('started_at', since)
    .order('started_at', { ascending: false })
    .limit(400);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    startedAt: row.started_at as string,
    endedAt: (row.ended_at as string | null) ?? null,
  }));
}
