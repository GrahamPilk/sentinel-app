import { StyleSheet, View } from 'react-native';

import { colors, spacing, Text } from '@/design-system';
import { isOnline, useDevices } from '@/features/code';
import { formatMinutes, minutesByDay, useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

/** Monday to Sunday of this week as short bars, today's drawn brighter. */
function WeekBars({ minutes, now }: { minutes: Map<string, number>; now: Date }) {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
  const most = Math.max(60, ...days.map((d) => minutes.get(d.toDateString()) ?? 0));
  return (
    <View style={styles.bars}>
      {days.map((d) => {
        const m = minutes.get(d.toDateString()) ?? 0;
        const isToday = d.toDateString() === now.toDateString();
        return (
          <View key={d.toDateString()} style={styles.barCol}>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { height: `${m ? Math.max(14, (m / most) * 100) : 0}%` },
                  isToday && styles.barToday,
                ]}
              />
            </View>
            <Text variant="label" tone={isToday ? 'primary' : 'faint'} style={styles.barDay}>
              {'MTWTFSS'[(d.getDay() + 6) % 7]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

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
  if (size === 'small') {
    return (
      <View style={styles.stat}>
        <View style={styles.leds}>
          {pcs.slice(0, 6).map((pc) => (
            <View key={pc.id} style={[styles.ledBig, isOnline(pc, now) && styles.ledOn]} />
          ))}
        </View>
        <Text variant="data">
          {online.length}/{pcs.length}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          PCs online
        </Text>
      </View>
    );
  }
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
      <View style={styles.stat}>
        <View style={styles.liftTop}>
          <Text variant="data">{workoutsThisWeek}</Text>
          <Text variant="caption" tone="secondary" numberOfLines={1} style={styles.flex}>
            this week · {weekStreak}w streak
          </Text>
        </View>
        <WeekBars minutes={minutesByDay(lift.data ?? [])} now={new Date()} />
      </View>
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
  leds: { flexDirection: 'row', gap: 5, marginBottom: spacing.sm },
  ledBig: { width: 10, height: 10, borderRadius: 2, backgroundColor: colors.line },
  liftTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  bars: { flexDirection: 'row', gap: 5, height: 46 },
  barCol: { flex: 1, gap: 3 },
  barTrack: {
    flex: 1,
    justifyContent: 'flex-end',
    borderRadius: 2,
    backgroundColor: colors.panelHigh,
  },
  barFill: { borderRadius: 2, backgroundColor: colors.lineStrong },
  barToday: { backgroundColor: colors.fg },
  barDay: { textAlign: 'center' },
  flex: { flex: 1 },
});
