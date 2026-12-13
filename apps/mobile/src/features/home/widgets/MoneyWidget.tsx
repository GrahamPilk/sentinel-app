import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';
import { byProject, formatMoney, GoalBar, progress, useMoneyStore } from '@/features/money';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

/** Money mode on Today: total saved, then each project's bar. */
export function MoneyWidget({ size }: WidgetProps) {
  const goals = useMoneyStore((s) => s.goals);
  if (goals.length === 0) return <Hint title="No goals yet" body="Tap to add one." />;
  const groups = byProject(goals);
  const saved = goals.reduce((sum, g) => sum + g.saved, 0);
  const target = goals.reduce((sum, g) => sum + g.target, 0);
  const shown = groups.slice(0, size === 'large' ? 6 : size === 'wide' ? 2 : 0);

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <Text variant="data">{formatMoney(saved)}</Text>
        <Text variant="caption" tone="secondary">
          of {formatMoney(target)}
        </Text>
      </View>
      {shown.length === 0 ? (
        <GoalBar value={progress({ saved, target })} />
      ) : (
        shown.map((group) => (
          <View key={group.project} style={styles.group}>
            <View style={styles.row}>
              <Text variant="caption" style={styles.flex} numberOfLines={1}>
                {group.project}
              </Text>
              <Text variant="label" tone="faint">
                {Math.round(progress(group) * 100)}%
              </Text>
            </View>
            <GoalBar value={progress(group)} height={4} />
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  group: { gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
