import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text } from '@/design-system';
import { isDoneOn, streak, todayProgress, useHabitsStore } from '@/features/habits';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

/** Today's habits as chips you tick right on Today, with a progress bar above. */
export function HabitsWidget({ size }: WidgetProps) {
  const habits = useHabitsStore((s) => s.habits);
  const toggle = useHabitsStore((s) => s.toggle);
  const today = new Date();
  if (habits.length === 0)
    return <Hint title="No habits yet" body="Tap to start one. Streaks start tomorrow." />;
  const { done, total } = todayProgress(habits, today);
  const shown = habits.slice(0, size === 'large' ? 12 : 4);

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <Text variant="dataSmall">
          {done}/{total}
        </Text>
        <View style={styles.bar}>
          <View style={[styles.fill, { width: `${total ? (done / total) * 100 : 0}%` }]} />
        </View>
      </View>
      <View style={styles.chips}>
        {shown.map((habit) => {
          const on = isDoneOn(habit, today);
          const run = streak(habit, today);
          return (
            <PressableScale
              key={habit.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={habit.name}
              onPress={() => toggle(habit.id, today)}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Icon
                name={on ? 'checkmark' : 'circle'}
                size={10}
                color={on ? colors.bg : colors.faint}
              />
              <Text variant="caption" style={on ? styles.onText : undefined} numberOfLines={1}>
                {habit.name}
                {run > 1 ? ` · ${run}` : ''}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: colors.nyxMint },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    height: 26,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelHigh,
    maxWidth: 160,
  },
  chipOn: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
  onText: { color: colors.bg },
});
