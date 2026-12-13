import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text } from '@/design-system';

import { isDoneOn, lastDays, streak, type Habit } from '../logic/habits';

const WEEKDAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

type HabitRowProps = {
  habit: Habit;
  onToggle: (date: Date) => void;
  onRemove?: () => void;
  /** Days shown, today last. */
  days?: number;
};

/** A habit with its last few days as tappable squares; today is the big one on the right. */
export function HabitRow({ habit, onToggle, onRemove, days = 7 }: HabitRowProps) {
  const today = new Date();
  const run = streak(habit, today);
  return (
    <View style={styles.row}>
      <View style={styles.name}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {habit.name}
        </Text>
        <Text variant="caption" tone={run > 0 ? 'success' : 'faint'}>
          {run > 0 ? `${run} day streak` : 'No streak yet'}
        </Text>
      </View>
      <View style={styles.days}>
        {lastDays(days, today).map((date, index) => {
          const done = isDoneOn(habit, date);
          const isToday = index === days - 1;
          return (
            <PressableScale
              key={date.toDateString()}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${habit.name}, ${date.toDateString()}`}
              onPress={() => onToggle(date)}
              hitSlop={4}
              style={[styles.day, isToday && styles.today, done && styles.done]}
            >
              {done ? (
                <Icon name="checkmark" size={isToday ? 12 : 9} color={colors.bg} />
              ) : (
                <Text variant="label" tone="faint">
                  {WEEKDAY[date.getDay()]}
                </Text>
              )}
            </PressableScale>
          );
        })}
      </View>
      {onRemove ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Delete ${habit.name}`}
          onPress={onRemove}
          hitSlop={8}
        >
          <Icon name="xmark" size={12} color={colors.faint} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  name: { flex: 1, gap: 2 },
  days: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  day: {
    width: 20,
    height: 20,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { width: 28, height: 28, borderColor: colors.lineStrong },
  done: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
});
