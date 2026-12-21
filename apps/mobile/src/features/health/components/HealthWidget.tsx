import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';

import { useHealth } from '../hooks/useHealth';
import { formatSleep } from '../logic/health';
import { ReadinessRing } from './ReadinessRing';

/** Today's readiness on the home grid: the ring, and sleep and steps when it's wide. */
export function HealthWidget({ size }: { size: string }) {
  const health = useHealth();
  if (health.source === 'off' || !health.connected) {
    return (
      <View style={styles.hint}>
        <Text variant="bodyStrong">Readiness</Text>
        <Text variant="caption" tone="secondary" numberOfLines={3}>
          Connect Apple Health or Google Health in Settings.
        </Text>
      </View>
    );
  }
  const summary = health.summary;
  const ready = summary?.readiness;
  const wide = size !== 'small';
  return (
    <View style={[styles.wrap, !wide && styles.small]}>
      <ReadinessRing score={ready?.score ?? null} size={wide ? 88 : 72} />
      <View style={[styles.text, !wide && styles.textSmall]}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {ready?.label ?? (health.isLoading ? 'Reading…' : 'No data')}
        </Text>
        {wide && summary ? (
          <Text variant="caption" tone="secondary" numberOfLines={2}>
            {[
              summary.today.sleepMinutes !== null
                ? `${formatSleep(summary.today.sleepMinutes)} sleep`
                : null,
              summary.today.steps !== null ? `${summary.today.steps.toLocaleString()} steps` : null,
            ]
              .filter(Boolean)
              .join(' · ') || 'Nothing logged yet today'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { flex: 1, justifyContent: 'flex-end', gap: spacing.xxs },
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  small: { flexDirection: 'column', gap: spacing.xs },
  text: { flex: 1, gap: spacing.xxs },
  textSmall: { flex: 0, alignItems: 'center' },
});
