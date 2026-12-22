import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

import { toBugReport, type BugProduct, type BugReport } from '../logic/bugs';

// public.bug_reports (Sentinel-Code ADR 0049): you add and read only your own reports.

/** "Sentinel App 1.0.0 (ios 26.1)": helps tell which build a report came from. */
export function bugSource(): string {
  const version = Constants.expoConfig?.version ?? '?';
  return `Sentinel App ${version} (${Platform.OS} ${String(Platform.Version)})`.slice(0, 120);
}

export async function sendBugReport(product: BugProduct, body: string): Promise<void> {
  const { error } = await supabase
    .from('bug_reports')
    .insert({ product, body, source: bugSource() });
  if (error) throw error;
}

export async function fetchMyBugReports(): Promise<BugReport[]> {
  const { data, error } = await supabase
    .from('bug_reports')
    .select('id, product, body, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []).map(toBugReport);
}
