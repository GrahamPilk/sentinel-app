import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, spacing, Text } from '@/design-system';

import { useHealth } from '../hooks/useHealth';
import { HealthStats } from './HealthStats';
import { ReadinessRing } from './ReadinessRing';

const SOURCE_NAME = { apple: 'Apple Health', google: 'Google Health', off: '' } as const;

/** Readiness from sleep, HRV and resting heart rate, plus today's numbers. Lives on Lift. */
export function HealthCard() {
  const health = useHealth();
  if (health.source === 'off' || !health.connected) {
    return (
      <Card label="Readiness">
        <Text variant="footnote" tone="secondary">
          {health.source === 'off'
            ? 'Connect Apple Health or Google Health to see how ready you are to train, from your sleep, HRV and resting heart rate.'
            : `${SOURCE_NAME[health.source]} isn’t connected yet.`}
        </Text>
        <Button
          label="Set up in Settings"
          variant="secondary"
          onPress={() => router.push('/settings')}
        />
      </Card>
    );
  }
  const summary = health.summary;
  const ready = summary?.readiness;
  return (
    <Card label={`Readiness · ${SOURCE_NAME[health.source]}`}>
      {health.error ? (
        <Text variant="footnote" tone="danger">
          {health.error.message}
        </Text>
      ) : null}
      <View style={styles.top}>
        <ReadinessRing score={ready?.score ?? null} />
        <View style={styles.text}>
          <Text variant="heading">
            {health.isLoading ? 'Reading…' : (ready?.label ?? 'No data')}
          </Text>
          {ready?.reasons.map((r) => (
            <Text key={r} variant="caption" tone="secondary">
              {r}
            </Text>
          ))}
        </View>
      </View>
      {summary ? <HealthStats summary={summary} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  text: { flex: 1, gap: spacing.xxs },
});
