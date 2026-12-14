import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text } from '@/design-system';
import { isDoneOn, lastDays, streak, todayProgress, useHabitsStore } from '@/features/habits';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

/**
 * Habits as a small readout: today's count and bar, then a row per habit with its last seven
 * days. The last square is today; tap it to tick the habit off without leaving Today.
 */
export function HabitsWidget({ size }: WidgetProps) {
  const habits = useHabitsStore((s) => s.habits);
  const toggle = useHabitsStore((s) => s.toggle);
  const today = new Date();
  if (habits.length === 0)
    return <Hint title="No habits yet" body="Tap to start one. Streaks start tomorrow." />;
  const { done, total } = todayProgress(habits, today);
  const shown = habits.slice(0, size === 'large' ? 8 : 3);
  const week = lastDays(7, today);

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
      {shown.map((habit) => {
        const on = isDoneOn(habit, today);
        const run = streak(habit, today);
        return (
          <View key={habit.id} style={styles.row}>
            <Text variant="caption" style={styles.name} numberOfLines={1}>
              {habit.name}
            </Text>
            <Text variant="label" tone="faint" style={styles.run}>
              {run > 0 ? `${run}d` : ''}
            </Text>
            {week.slice(0, 6).map((day) => (
              <View
                key={day.toDateString()}
                style={[styles.day, isDoneOn(habit, day) && styles.dayOn]}
              />
            ))}
            <PressableScale
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${habit.name}, today`}
              hitSlop={8}
              onPress={() => toggle(habit.id, today)}
              style={[styles.today, on && styles.dayOn]}
            >
              {on ? <Icon name="checkmark" size={9} color={colors.bg} /> : null}
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}

const DAY = 12;

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.sm, justifyContent: 'flex-end' },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: colors.nyxMint },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { flex: 1 },
  run: { width: 34, textAlign: 'right', marginRight: spacing.xs },
  day: { width: DAY, height: DAY, borderRadius: 2, backgroundColor: colors.line },
  dayOn: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
  today: {
    width: DAY + 6,
    height: DAY + 6,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
