import { Badge, Card, EmptyState, ListRow, Screen, Text } from '@/design-system';
import { ApprovalsCard } from '@/features/approvals';
import { router } from 'expo-router';

import { DeviceList } from '../components/DeviceList';
import { NyxHistory } from '../components/NyxHistory';
import { NyxMemory } from '../components/NyxMemory';
import { useDevices, useNyxNotes, useNyxSessions, usePlan } from '../hooks/useCode';
import { hasNyxSync, planLabel } from '../logic/code';

export function CodeScreen() {
  const plan = usePlan();
  const devices = useDevices();
  const notes = useNyxNotes();
  const sessions = useNyxSessions();
  const pro = plan.data !== undefined && hasNyxSync(plan.data);

  const refresh = () => {
    void plan.refetch();
    void devices.refetch();
    if (pro) {
      void notes.refetch();
      void sessions.refetch();
    }
  };

  return (
    <Screen
      title="Code"
      subtitle="Sentinel Code on your PCs"
      onRefresh={refresh}
      refreshing={devices.isRefetching}
      right={
        plan.data ? <Badge label={planLabel(plan.data)} tone={pro ? 'accent' : 'neutral'} /> : null
      }
    >
      <ApprovalsCard />
      {devices.error ? (
        <Card>
          <Text tone="danger">{"Couldn't load your PCs. Pull to try again."}</Text>
        </Card>
      ) : (
        <DeviceList devices={devices.data ?? []} />
      )}
      <Card flush>
        <ListRow
          first
          title="Approve agents from your phone"
          subtitle="Get a notification when an agent needs your OK"
          onPress={() => router.push('/approvals')}
        />
      </Card>
      {pro ? (
        <>
          <NyxMemory notes={notes.data ?? []} />
          <NyxHistory sessions={sessions.data ?? []} />
        </>
      ) : plan.data ? (
        <Card label="Nyx">
          <EmptyState
            title="Nyx syncs on Pro"
            body="With Sentinel Code Pro, what Nyx remembers and your conversations with her follow you here."
          />
        </Card>
      ) : null}
    </Screen>
  );
}
