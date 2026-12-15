import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useUserId } from '@/lib/auth';
import { isNotConnectedError } from '@/lib/supabase';

import {
  answerApproval,
  enableApprovalPush,
  fetchOpenApprovals,
  registerApprovalActions,
} from '../api/approvalsApi';
import { APPROVALS_PATH, notificationIntent } from '../logic/approvals';

/** Open prompts from your PCs. `connected` is false until the approvals table exists. */
export function useApprovals() {
  const userId = useUserId();
  const query = useQuery({
    queryKey: ['approvals', userId],
    queryFn: fetchOpenApprovals,
    refetchInterval: 15_000,
    retry: (count, error) => !isNotConnectedError(error) && count < 1,
  });
  const connected = query.error ? !isNotConnectedError(query.error) : query.isSuccess ? true : null;
  return { ...query, connected };
}

export function useAnswerApproval() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, allow }: { id: string; allow: boolean }) => answerApproval(id, allow),
    onSettled: () => client.invalidateQueries({ queryKey: ['approvals'] }),
  });
}

export function useEnableApprovalPush() {
  return useMutation({ mutationFn: enableApprovalPush });
}

/**
 * Sets up the notification's Approve / Deny buttons and acts on them: an action answers the
 * prompt, a plain tap opens the approvals sheet. Each response is handled once.
 */
export function useApprovalLinks() {
  const last = Notifications.useLastNotificationResponse();
  const answer = useAnswerApproval();
  const { mutate } = answer;
  const handled = useRef<string | null>(null);

  useEffect(() => {
    void registerApprovalActions().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!last) return;
    const key = `${last.notification.request.identifier}:${last.actionIdentifier}`;
    if (handled.current === key) return;
    const content = last.notification.request.content;
    const intent = notificationIntent(
      content.categoryIdentifier,
      last.actionIdentifier,
      content.data,
    );
    if (!intent) return;
    handled.current = key;
    if (intent.kind === 'answer') mutate({ id: intent.id, allow: intent.allow });
    else router.push(APPROVALS_PATH);
  }, [last, mutate]);
}
