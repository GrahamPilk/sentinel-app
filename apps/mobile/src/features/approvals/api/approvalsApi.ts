import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

import { supabase } from '@/lib/supabase';

import {
  APPROVAL_CATEGORY,
  APPROVE_ACTION,
  DENY_ACTION,
  toApproval,
  type Approval,
} from '../logic/approvals';

// Rows are the user's own (RLS); the phone may only flip an open prompt to allowed or denied.

export async function fetchOpenApprovals(): Promise<Approval[]> {
  const { data, error } = await supabase
    .from('agent_approvals')
    .select('id, device_id, project, agent, tool, summary, reason, created_at, expires_at')
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []).map(toApproval);
}

/** Returns false when the prompt was already answered on the PC or expired. */
export async function answerApproval(id: string, allow: boolean): Promise<boolean> {
  const { data, error } = await supabase
    .from('agent_approvals')
    .update({ status: allow ? 'allowed' : 'denied', decided_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'pending')
    .select('id');
  if (error) throw error;
  return (data ?? []).length > 0;
}

/** Approve and Deny buttons on the notification itself (long-press or pull down). */
export async function registerApprovalActions(): Promise<void> {
  await Notifications.setNotificationCategoryAsync(APPROVAL_CATEGORY, [
    {
      identifier: APPROVE_ACTION,
      buttonTitle: 'Approve',
      options: { opensAppToForeground: true, isAuthenticationRequired: true },
    },
    {
      identifier: DENY_ACTION,
      buttonTitle: 'Deny',
      options: { opensAppToForeground: true, isDestructive: true },
    },
  ]);
}

/**
 * Asks to send notifications and saves this phone's Expo push token to the user's account so
 * their PCs can ping it. Returns false when notifications aren't allowed or this is Expo Go.
 */
export async function enableApprovalPush(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;
  const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)
    ?.eas?.projectId;
  if (!projectId) return false;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  const { error } = await supabase
    .from('push_tokens')
    .upsert({ token, platform: 'ios', updated_at: new Date().toISOString() });
  if (error) throw error;
  return true;
}
