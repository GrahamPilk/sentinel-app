import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreferences } from '@/features/preferences';
import { useGoogleAuth } from '@/lib/google';

import {
  connectAppleHealth,
  fetchAppleHealthDays,
  isAppleHealthAvailable,
} from '../api/appleHealth';
import { fetchGoogleHealthDays, GOOGLE_HEALTH_SCOPES, googleHealth } from '../api/googleHealth';
import { summarize, type HealthSource } from '../logic/health';

/** A week: today plus six days of baseline for HRV and resting heart rate. */
const DAYS = 7;

function fetchDays(source: HealthSource) {
  if (source === 'apple') return fetchAppleHealthDays(DAYS);
  if (source === 'google') return fetchGoogleHealthDays(DAYS);
  return Promise.resolve([]);
}

/** Is the chosen source ready to read? Apple: in this build; Google: signed in. */
export function useHealthConnection() {
  const source = usePreferences((s) => s.healthSource);
  return useQuery({
    queryKey: ['health', 'connection', source],
    queryFn: async () => {
      if (source === 'apple') return isAppleHealthAvailable();
      if (source === 'google') return googleHealth.isConnected();
      return false;
    },
  });
}

/** The last week of health numbers and today's readiness, from whichever source is picked. */
export function useHealth() {
  const source = usePreferences((s) => s.healthSource);
  const connection = useHealthConnection();
  const query = useQuery({
    queryKey: ['health', 'days', source],
    queryFn: () => fetchDays(source),
    enabled: source !== 'off' && connection.data === true,
    staleTime: 10 * 60_000,
    refetchInterval: 30 * 60_000,
    retry: 1,
  });
  const summary = query.data?.length ? summarize(query.data) : null;
  return { ...query, source, connected: connection.data === true, summary };
}

export function useConnectAppleHealth() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: connectAppleHealth,
    onSuccess: () => client.invalidateQueries({ queryKey: ['health'] }),
  });
}

export function useConnectGoogleHealth() {
  const client = useQueryClient();
  return useGoogleAuth(googleHealth, GOOGLE_HEALTH_SCOPES, () => {
    void client.invalidateQueries({ queryKey: ['health'] });
  });
}

export function useDisconnectGoogleHealth() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: googleHealth.disconnect,
    onSuccess: () => client.invalidateQueries({ queryKey: ['health'] }),
  });
}
