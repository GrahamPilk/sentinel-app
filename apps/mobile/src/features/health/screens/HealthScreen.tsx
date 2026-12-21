import { StyleSheet, View } from 'react-native';

import { Card, colors, Screen, spacing, Text } from '@/design-system';

import { HealthCard } from '../components/HealthCard';
import { useHealth } from '../hooks/useHealth';
import { formatSleep } from '../logic/health';

const WEEKDAY = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

/** Readiness plus the week behind it, newest first. */
export function HealthScreen() {
  const health = useHealth();
  const days = [...(health.data ?? [])].reverse();
  return (
    <Screen
      title="Health"
      subtitle="Sleep, steps and heart"
      onRefresh={() => void health.refetch()}
      refreshing={health.isRefetching}
    >
      <HealthCard />
      {days.length ? (
        <Card label="This week" flush>
          {days.map((d, i) => (
            <View key={d.date} style={[styles.row, i > 0 && styles.divider]}>
              <Text variant="label" tone="secondary" style={styles.day}>
                {i === 0 ? 'Today' : WEEKDAY.format(new Date(`${d.date}T12:00`))}
              </Text>
              <Text variant="mono" style={styles.cell}>
                {d.sleepMinutes !== null ? formatSleep(d.sleepMinutes) : '—'}
              </Text>
              <Text variant="mono" style={styles.cell}>
                {d.steps !== null ? d.steps.toLocaleString() : '—'}
              </Text>
              <Text variant="mono" tone="secondary" style={styles.cell}>
                {d.restingHr !== null ? `${Math.round(d.restingHr)} bpm` : '—'}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  day: { width: 56 },
  cell: { flex: 1, textAlign: 'right' },
});
