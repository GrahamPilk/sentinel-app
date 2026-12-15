import { Button, Card, EmptyState, Screen, Text } from '@/design-system';

import { ApprovalsCard } from '../components/ApprovalsCard';
import { useApprovals, useEnableApprovalPush } from '../hooks/useApprovals';

/** Every prompt your agents are waiting on, plus turning on the push that brings you here. */
export function ApprovalsScreen() {
  const approvals = useApprovals();
  const push = useEnableApprovalPush();
  const open = approvals.data ?? [];

  return (
    <Screen
      title="Approvals"
      subtitle="Agents waiting on you"
      onRefresh={() => void approvals.refetch()}
      refreshing={approvals.isRefetching}
    >
      {approvals.connected === false ? (
        <Card>
          <EmptyState
            title="Not switched on yet"
            body="Phone approvals need an update to your Sentinel account. They'll show here once it's on."
          />
        </Card>
      ) : open.length ? (
        <ApprovalsCard />
      ) : (
        <Card>
          <EmptyState
            title="Nothing waiting"
            body="When an agent on your PC needs your OK, it shows up here."
          />
        </Card>
      )}

      <Card label="Notifications">
        <Text variant="footnote" tone="secondary">
          On your PC, turn on Settings &gt; Account &gt; “Approve agents from my phone”. Then let
          this phone get a notification you can approve right from the Lock Screen.
        </Text>
        <Button
          label={push.data ? 'Notifications on' : 'Notify me on this phone'}
          variant="secondary"
          loading={push.isPending}
          disabled={push.data === true}
          onPress={() => push.mutate()}
        />
        {push.data === false ? (
          <Text variant="footnote" tone="danger">
            Notifications are off for Sentinel, or this is Expo Go. Turn them on in Settings &gt;
            Notifications &gt; Sentinel.
          </Text>
        ) : null}
        {push.error ? (
          <Text variant="footnote" tone="danger">
            {push.error.message}
          </Text>
        ) : null}
      </Card>
    </Screen>
  );
}
