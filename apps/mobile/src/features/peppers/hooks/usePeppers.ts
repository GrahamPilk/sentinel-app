import { useQuery } from '@tanstack/react-query';

import { useUserId } from '@/lib/auth';
import { isNotConnectedError } from '@/lib/supabase';

import { fetchRecentEntries } from '../api/peppersApi';
import { summarizePeppers } from '../logic/peppers';

export function usePeppers() {
  const userId = useUserId();
  const query = useQuery({
    queryKey: ['peppers', 'entries', userId],
    queryFn: () => fetchRecentEntries(userId),
    retry: (count, error) => !isNotConnectedError(error) && count < 1,
  });
  return {
    ...query,
    connected: query.error ? !isNotConnectedError(query.error) : query.isSuccess ? true : undefined,
    summary: query.data ? summarizePeppers(query.data) : null,
  };
}
