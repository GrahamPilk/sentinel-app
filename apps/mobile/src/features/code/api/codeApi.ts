import { supabase } from '@/lib/supabase';

import { parseNyxNotes, parseTurns, toPlan } from '../logic/code';
import type { Device, NyxNote, NyxSession, Plan } from '../logic/types';

// Every read here is limited to the signed-in user's own rows by row level security in
// Sentinel_main (Sentinel-Code ADR 0034). The phone never writes Code data in v1.

export async function fetchPlan(): Promise<Plan> {
  const { data, error } = await supabase.rpc('my_plan');
  if (error) throw error;
  return toPlan(data);
}

export async function fetchDevices(): Promise<Device[]> {
  const { data, error } = await supabase
    .from('devices')
    .select('id, name, platform, app_version, last_seen_at')
    .order('last_seen_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: (row.name as string) || 'Unnamed PC',
    platform: row.platform as string,
    appVersion: row.app_version as string,
    lastSeenAt: row.last_seen_at as string,
  }));
}

export async function fetchNyxNotes(): Promise<NyxNote[]> {
  const { data, error } = await supabase.from('nyx_memory').select('notes').maybeSingle();
  if (error) throw error;
  return parseNyxNotes((data?.notes as string | undefined) ?? null);
}

const SESSION_COLUMNS = 'id, kind, title, started_at, ended_at, turns';

function toSession(row: Record<string, unknown>): NyxSession {
  return {
    id: row.id as string,
    kind: row.kind === 'dictation' ? 'dictation' : 'talk',
    title: (row.title as string) ?? '',
    startedAt: row.started_at as string,
    endedAt: row.ended_at as string,
    turns: parseTurns(row.turns),
  };
}

export async function fetchNyxSessions(limit = 20): Promise<NyxSession[]> {
  const { data, error } = await supabase
    .from('nyx_sessions')
    .select(SESSION_COLUMNS)
    .is('deleted_at', null)
    .order('started_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map(toSession);
}

export async function fetchNyxSession(id: string): Promise<NyxSession | null> {
  const { data, error } = await supabase
    .from('nyx_sessions')
    .select(SESSION_COLUMNS)
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data ? toSession(data) : null;
}
