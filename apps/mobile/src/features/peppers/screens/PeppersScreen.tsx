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

import { usePeppers } from '../hooks/usePeppers';

export function PeppersScreen() {
  const peppers = usePeppers();
  const summary = peppers.summary;

  return (
    <Screen
      title="Peppers"
      subtitle="Peppers Coaching"
      onRefresh={() => void peppers.refetch()}
      refreshing={peppers.isRefetching}
    >
      {peppers.error ? (
        <Card>
          <Text tone="danger">{"Couldn't load Peppers. Pull to try again."}</Text>
        </Card>
      ) : null}
      {summary && summary.week > 0 ? (
        <>
          <StatRow>
            <StatTile label="Today" value={String(summary.today)} hint="entries" emphasis />
            <StatTile label="7 days" value={String(summary.week)} hint="entries" />
          </StatRow>
          <Card label="This week" flush>
            {summary.byDomain.map((d, index) => (
              <ListRow
                key={d.domain}
                first={index === 0}
                title={d.label}
                detail={String(d.count)}
              />
            ))}
          </Card>
          {summary.lastAt ? (
            <Text variant="footnote" tone="secondary">
              Last entry {timeAgo(summary.lastAt)}
            </Text>
          ) : null}
        </>
      ) : peppers.isSuccess ? (
        <Card>
          <EmptyState
            title="Nothing synced this week"
            body='In Peppers, turn on "Show in Sentinel" in Settings, then log as usual.'
          />
        </Card>
      ) : null}
      <Button
        label="Open Peppers"
        variant="secondary"
        onPress={() => void openApp('peppers://', 'Peppers Coaching')}
      />
    </Screen>
  );
}
