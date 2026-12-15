import { StyleSheet, View } from 'react-native';

import {
  ActivityHeatmap,
  Button,
  Card,
  colors,
  EmptyState,
  ListRow,
  radii,
  Screen,
  spacing,
  StatRow,
  StatTile,
  Text,
} from '@/design-system';
import { HealthCard } from '@/features/health';
import { openApp } from '@/lib/links';
import { timeAgo } from '@/lib/time';

import { BodyMap } from '../components/BodyMap';
import { useLift } from '../hooks/useLift';
import { useRecovery } from '../hooks/useRecovery';
import { formatMinutes, minutesByDay, trainingLevel } from '../logic/lift';
import { recoverySummary } from '../logic/recovery';

export function LiftScreen() {
  const lift = useLift();
  const { recovery } = useRecovery();
  const muscles = recovery ? recoverySummary(recovery) : null;
  const summary = lift.summary;
  const workouts = lift.data ?? [];
  const recent = workouts.filter((w) => w.endedAt).slice(0, 8);
  const byDay = minutesByDay(workouts);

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

      <HealthCard />

      {recovery && muscles ? (
        <Card label="Recovery">
          <BodyMap recovery={recovery} />
          {muscles.worked.length > 0 ? (
            <View style={styles.bars}>
              {muscles.worked.slice(0, 6).map((m) => (
                <View key={m.muscle} style={styles.barRow}>
                  <Text variant="label" tone="secondary" style={styles.barLabel} numberOfLines={1}>
                    {m.label}
                  </Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(m.value * 100)}%` }]} />
                  </View>
                  <Text variant="label" style={styles.pct}>
                    {Math.round(m.value * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          <View style={styles.readyBlock}>
            <Text variant="label" tone="faint">
              {muscles.worked.length === 0 ? 'Everything is fresh' : 'Ready to train'}
            </Text>
            <View style={styles.chips}>
              {muscles.ready.map((label) => (
                <View key={label} style={styles.chip}>
                  <Text variant="label" tone="secondary">
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Card>
      ) : null}

      {lift.isSuccess && workouts.length > 0 ? (
        <Card
          label="Training"
          right={
            <Text variant="label" tone="faint">
              {byDay.size} days, 6 months
            </Text>
          }
        >
          <ActivityHeatmap
            levelFor={(date) => trainingLevel(byDay.get(date.toDateString()))}
            levels={3}
            accessibilityLabel={`Trained on ${byDay.size} days in the last six months`}
          />
          <View style={styles.key}>
            <Text variant="label" tone="faint">
              Less
            </Text>
            {[0, 1, 2, 3].map((level) => (
              <View
                key={level}
                style={[
                  styles.keyCell,
                  level > 0 && {
                    backgroundColor: colors.nyxMint,
                    opacity: 0.35 + 0.65 * (level / 3),
                  },
                ]}
              />
            ))}
            <Text variant="label" tone="faint">
              More
            </Text>
          </View>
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
  bars: { gap: spacing.sm, paddingTop: spacing.xs },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  barLabel: { width: 76 },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.panelHigh },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.muted },
  pct: { width: 36, textAlign: 'right' },
  readyBlock: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  key: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  keyCell: { width: 10, height: 10, borderRadius: 2, backgroundColor: colors.panelHigh },
});
