import { supabase } from '@/lib/supabase';

import type { PeppersEntry } from '../logic/peppers';

/**
 * Peppers syncs entries to the `peppers` schema only when the user turns on its "Show in
 * Sentinel" switch. Only the kind and time are read: the entry's contents stay in Peppers.
 */
export async function fetchRecentEntries(userId: string): Promise<PeppersEntry[]> {
  const since = new Date(Date.now() - 8 * 24 * 60 * 60_000).toISOString();
  const { data, error } = await supabase
    .schema('peppers')
    .from('rows')
    .select('domain, id, occurred_at')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .gte('occurred_at', since)
    .limit(1000);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    domain: row.domain as string,
    id: row.id as string,
    occurredAt: (row.occurred_at as string | null) ?? null,
  }));
}
