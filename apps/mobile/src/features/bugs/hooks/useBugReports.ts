import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUserId } from '@/lib/auth';
import { isNotConnectedError } from '@/lib/supabase';

import { fetchMyBugReports, sendBugReport } from '../api/bugsApi';
import type { BugProduct } from '../logic/bugs';

export function useMyBugReports() {
  const userId = useUserId();
  const query = useQuery({
    queryKey: ['bugs', userId],
    queryFn: fetchMyBugReports,
    retry: (count, error) => !isNotConnectedError(error) && count < 1,
  });
  /** False until the bug_reports table exists in Sentinel_main. */
  const connected = query.error ? !isNotConnectedError(query.error) : true;
  return { ...query, connected };
}

export function useSendBugReport() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ product, body }: { product: BugProduct; body: string }) =>
      sendBugReport(product, body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bugs'] }),
  });
}
