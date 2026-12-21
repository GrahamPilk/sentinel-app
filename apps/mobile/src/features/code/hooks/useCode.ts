import { useQuery } from '@tanstack/react-query';

import {
  fetchDevices,
  fetchNyxNotes,
  fetchNyxSession,
  fetchNyxSessions,
  fetchPlan,
} from '../api/codeApi';
import { hasNyxSync } from '../logic/code';

export function usePlan() {
  return useQuery({ queryKey: ['code', 'plan'], queryFn: fetchPlan });
}

export function useDevices() {
  // Refetch every minute while open, so "online" stays honest.
  return useQuery({
    queryKey: ['code', 'devices'],
    queryFn: fetchDevices,
    refetchInterval: 60_000,
  });
}

export function useNyxNotes() {
  const plan = usePlan();
  return useQuery({
    queryKey: ['code', 'nyx-notes'],
    queryFn: fetchNyxNotes,
    enabled: plan.data !== undefined && hasNyxSync(plan.data),
  });
}

export function useNyxSessions() {
  const plan = usePlan();
  return useQuery({
    queryKey: ['code', 'nyx-sessions'],
    queryFn: () => fetchNyxSessions(),
    enabled: plan.data !== undefined && hasNyxSync(plan.data),
  });
}

export function useNyxSession(id: string) {
  return useQuery({ queryKey: ['code', 'nyx-session', id], queryFn: () => fetchNyxSession(id) });
}
