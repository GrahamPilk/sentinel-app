import { supabase } from '@/lib/supabase';

import type { LiftWorkout } from '../logic/lift';

/** About a season of workouts: enough for the week, the streak and the recent list. */
const LOOKBACK_DAYS = 120;

export async function fetchRecentWorkouts(userId: string): Promise<LiftWorkout[]> {
  const since = new Date(Date.now() - LOOKBACK_DAYS * 24 * 60 * 60_000).toISOString();
  const { data, error } = await supabase
    .schema('lift')
    .from('workouts')
    .select('id, name, started_at, ended_at')
    .eq('owner_id', userId)
    .gte('started_at', since)
    .order('started_at', { ascending: false })
    .limit(300);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    startedAt: row.started_at as string,
    endedAt: (row.ended_at as string | null) ?? null,
  }));
}
