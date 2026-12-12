import {
  Button,
  Card,
  EmptyState,
  ListRow,
  Screen,
  StatRow,
  StatTile,
  Text,
} from '@/design-system';
import { openApp } from '@/lib/links';
import { timeAgo } from '@/lib/time';

import { useLift } from '../hooks/useLift';
import { formatMinutes } from '../logic/lift';

export function LiftScreen() {
  const lift = useLift();
  const summary = lift.summary;
  const recent = (lift.data ?? []).filter((w) => w.endedAt).slice(0, 8);

  return (
    <Screen
      title="Lift"
      subtitle="Talos Lift"
      onRefresh={() => void lift.refetch()}
      refreshing={lift.isRefetching}
    >
      {lift.error ? (
        <Card>
          <Text tone="danger">{"Couldn't load your workouts. Pull to try again."}</Text>
        </Card>
      ) : null}
      {summary ? (
        <StatRow>
          <StatTile
            label="This week"
            value={String(summary.workoutsThisWeek)}
            hint={summary.workoutsThisWeek === 1 ? 'session' : 'sessions'}
            emphasis
          />
          <StatTile label="Time" value={formatMinutes(summary.minutesThisWeek)} hint="this week" />
          <StatTile label="Streak" value={`${summary.weekStreak}w`} hint="weeks in a row" />
          <StatTile
            label="Last"
            value={summary.last ? timeAgo(summary.last.startedAt) : '—'}
            hint={summary.last?.name ?? 'no workouts yet'}
          />
        </StatRow>
      ) : null}
      {recent.length > 0 ? (
        <Card label="Recent" flush>
          {recent.map((w, index) => (
            <ListRow key={w.id} first={index === 0} title={w.name} detail={timeAgo(w.startedAt)} />
          ))}
        </Card>
      ) : lift.isSuccess ? (
        <Card>
          <EmptyState
            title="No workouts yet"
            body="Log a workout in Talos and your week shows up here."
          />
        </Card>
      ) : null}
      <Button
        label="Open Talos"
        variant="secondary"
        onPress={() => void openApp('talos://', 'Talos')}
      />
    </Screen>
  );
}
