import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text } from '@/design-system';

import { AUTO_LABEL, isDoneOn, lastDays, streak, type Habit } from '../logic/habits';

const WEEKDAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

type HabitRowProps = {
  habit: Habit;
  onToggle: (date: Date) => void;
  onRemove?: () => void;
  /** Tapping the name opens the habit's heatmap. */
  onOpen?: () => void;
  /** Days shown, today last. */
  days?: number;
};

/** A habit, its streak, and its last few days as a full-width row of tappable days; today is last, outlined. */
export function HabitRow({ habit, onToggle, onRemove, onOpen, days = 7 }: HabitRowProps) {
  const today = new Date();
  const run = streak(habit, today);
  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <PressableScale
          containerStyle={styles.name}
          accessibilityRole="button"
          accessibilityLabel={`${habit.name}, ${run} day streak`}
          accessibilityHint="Opens its heatmap"
          onPress={onOpen}
          disabled={!onOpen}
          scaleTo={0.98}
          style={styles.nameInner}
        >
          <Text variant="bodyStrong" numberOfLines={1}>
            {habit.name}
          </Text>
          {habit.auto ? (
            <Text variant="caption" tone="faint" numberOfLines={1}>
              Auto from {AUTO_LABEL[habit.auto]}
            </Text>
          ) : null}
        </PressableScale>
        <Text variant="dataSmall" tone={run > 0 ? 'success' : 'faint'}>
          {run}
          <Text variant="label" tone="faint">
            {' '}
            day{run === 1 ? '' : 's'}
          </Text>
        </Text>
        {onRemove ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Delete ${habit.name}`}
            onPress={onRemove}
            hitSlop={16}
            style={styles.remove}
          >
            <Icon name="xmark" size={12} color={colors.faint} />
          </PressableScale>
        ) : null}
      </View>
      <View style={styles.days}>
        {lastDays(days, today).map((date, index) => {
          const done = isDoneOn(habit, date);
          const isToday = index === days - 1;
          return (
            <PressableScale
              key={date.toDateString()}
              containerStyle={styles.dayWrap}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${habit.name}, ${date.toDateString()}`}
              onPress={() => onToggle(date)}
              hitSlop={{ top: 8, bottom: 8 }}
              style={[styles.day, isToday && styles.today, done && styles.done]}
            >
              {done ? (
                <Icon name="checkmark" size={isToday ? 13 : 10} color={colors.bg} />
              ) : (
                <Text variant="label" tone={isToday ? 'primary' : 'faint'}>
                  {WEEKDAY[date.getDay()]}
                </Text>
              )}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm + 2, paddingVertical: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1 },
  nameInner: { gap: 2 },
  remove: { marginLeft: spacing.xs },
  days: { flexDirection: 'row', gap: 6 },
  dayWrap: { flex: 1 },
  day: {
    height: 32,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { borderColor: colors.fg },
  done: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
});
