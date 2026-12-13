import { StyleSheet, View } from 'react-native';

import { colors, spacing, Text } from '@/design-system';
import { isOnline, useDevices } from '@/features/code';
import { formatMinutes, useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

function Stat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="data">{value}</Text>
      <Text variant="caption" tone="secondary" numberOfLines={1}>
        {label}
      </Text>
      {sub ? (
        <Text variant="caption" tone="faint" numberOfLines={1}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

export function CodeWidget({ size }: WidgetProps) {
  const devices = useDevices();
  const now = new Date();
  const pcs = devices.data ?? [];
  if (!devices.data)
    return <Hint title={devices.isError ? 'Can’t reach Sentinel Code' : 'Looking for PCs'} />;
  if (pcs.length === 0)
    return <Hint title="No PCs yet" body="Sign in to Sentinel Code on your PC." />;
  const online = pcs.filter((d) => isOnline(d, now));
  if (size === 'small') return <Stat value={`${online.length}/${pcs.length}`} label="PCs online" />;
  return (
    <View style={styles.rows}>
      {pcs.slice(0, 3).map((pc) => (
        <View key={pc.id} style={styles.pc}>
          <View style={[styles.led, isOnline(pc, now) && styles.ledOn]} />
          <Text variant="footnote" style={styles.flex} numberOfLines={1}>
            {pc.name}
          </Text>
          <Text variant="caption" tone="faint">
            {isOnline(pc, now) ? 'online' : 'off'}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function LiftWidget({ size }: WidgetProps) {
  const lift = useLift();
  if (lift.connected === false) return <Hint title="Talos Lift isn’t connected" />;
  if (!lift.summary) return <Hint title="Loading your week" />;
  const { workoutsThisWeek, minutesThisWeek, weekStreak, last } = lift.summary;
  if (size === 'small') {
    return (
      <Stat
        value={String(workoutsThisWeek)}
        label="workouts this week"
        sub={`${weekStreak} wk streak`}
      />
    );
  }
  return (
    <View style={styles.split}>
      <Stat
        value={String(workoutsThisWeek)}
        label="this week"
        sub={formatMinutes(minutesThisWeek)}
      />
      <Stat value={String(weekStreak)} label="week streak" sub={last ? last.name : undefined} />
    </View>
  );
}

export function PeppersWidget({ size }: WidgetProps) {
  const peppers = usePeppers();
  if (peppers.connected === false) return <Hint title="Peppers isn’t connected yet" />;
  if (!peppers.summary) return <Hint title="Loading" />;
  const { today, week, byDomain } = peppers.summary;
  if (size === 'small')
    return <Stat value={String(today)} label="logged today" sub={`${week} this week`} />;
  return (
    <View style={styles.split}>
      <Stat value={String(today)} label="today" sub={`${week} this week`} />
      <View style={styles.flex}>
        {byDomain.slice(0, 3).map((d) => (
          <Text key={d.domain} variant="caption" tone="secondary" numberOfLines={1}>
            {d.label} · {d.count}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, justifyContent: 'flex-end' },
  split: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg },
  rows: { flex: 1, justifyContent: 'flex-end', gap: spacing.xs + 2 },
  pc: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  led: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.faint },
  ledOn: { backgroundColor: colors.ok },
  flex: { flex: 1 },
});
