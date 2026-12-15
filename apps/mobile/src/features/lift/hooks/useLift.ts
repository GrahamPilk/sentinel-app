import { useQuery } from '@tanstack/react-query';

import { useUserId } from '@/lib/auth';
import { isNotConnectedError } from '@/lib/supabase';

import { fetchRecentWorkouts } from '../api/liftApi';
import { summarizeLift } from '../logic/lift';

export function useLift({ enabled = true }: { enabled?: boolean } = {}) {
  const userId = useUserId();
  const query = useQuery({
    queryKey: ['lift', 'workouts', userId],
    queryFn: () => fetchRecentWorkouts(userId),
    enabled,
    retry: (count, error) => !isNotConnectedError(error) && count < 1,
  });
  return {
    ...query,
    connected: query.error ? !isNotConnectedError(query.error) : query.isSuccess ? true : undefined,
    summary: query.data ? summarizeLift(query.data) : null,
  };
}
