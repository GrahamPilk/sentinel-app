import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  colors,
  spacing,
  EmptyState,
  ListRow,
  Screen,
  StatRow,
  StatTile,
  Text,
} from '@/design-system';
import { openApp } from '@/lib/links';
import { timeAgo } from '@/lib/time';

import { BodyMap } from '../components/BodyMap';
import { useLift } from '../hooks/useLift';
import { useRecovery } from '../hooks/useRecovery';
import { recoverySummary } from '../logic/recovery';
import { formatMinutes } from '../logic/lift';

export function LiftScreen() {
  const lift = useLift();
  const { recovery } = useRecovery();
  const muscles = recovery ? recoverySummary(recovery) : null;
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
      {recovery && muscles ? (
        <Card label="Recovery">
          <BodyMap recovery={recovery} />
          {muscles.worked.length > 0 ? (
            <View style={styles.bars}>
              {muscles.worked.slice(0, 6).map((m) => (
                <View key={m.muscle} style={styles.barRow}>
                  <Text variant="footnote" style={styles.barLabel}>
                    {m.label}
                  </Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(m.value * 100)}%` }]} />
                  </View>
                  <Text variant="mono" tone="secondary" style={styles.pct}>
                    {Math.round(m.value * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          <Text variant="footnote" tone="secondary">
            {muscles.worked.length === 0
              ? 'Everything is fresh. Pick anything.'
              : `Ready to train: ${muscles.ready.join(', ') || 'nothing yet, rest up'}.`}
          </Text>
        </Card>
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

const styles = StyleSheet.create({
  bars: { gap: spacing.sm },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { width: 84 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.panelHigh },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.nyxMint },
  pct: { width: 40, textAlign: 'right' },
});
