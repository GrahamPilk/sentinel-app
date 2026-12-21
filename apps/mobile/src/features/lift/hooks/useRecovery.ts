import { useQuery } from '@tanstack/react-query';

import { useUserId } from '@/lib/auth';
import { isNotConnectedError } from '@/lib/supabase';

import { fetchRecentSets } from '../api/recoveryApi';
import { recoveryByMuscle } from '../logic/recovery';

export function useRecovery() {
  const userId = useUserId();
  const query = useQuery({
    queryKey: ['lift', 'recovery', userId],
    queryFn: () => fetchRecentSets(userId),
    retry: (count, error) => !isNotConnectedError(error) && count < 1,
    refetchInterval: 15 * 60_000,
  });
  return { ...query, recovery: query.data ? recoveryByMuscle(query.data) : null };
}
