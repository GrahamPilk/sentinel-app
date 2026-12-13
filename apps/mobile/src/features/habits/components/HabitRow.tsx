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

/** A habit with its last few days as tappable squares; today is the big one on the right. */
export function HabitRow({ habit, onToggle, onRemove, onOpen, days = 7 }: HabitRowProps) {
  const today = new Date();
  const run = streak(habit, today);
  return (
    <View style={styles.row}>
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
        <Text variant="caption" tone={run > 0 ? 'success' : 'faint'} numberOfLines={1}>
          {run > 0 ? `${run} day streak` : 'No streak yet'}
          {habit.auto ? ` · auto: ${AUTO_LABEL[habit.auto]}` : ''}
        </Text>
      </PressableScale>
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
              hitSlop={{ top: 10, bottom: 10, left: 3, right: 3 }}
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
          hitSlop={16}
        >
          <Icon name="xmark" size={12} color={colors.faint} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  name: { flex: 1 },
  nameInner: { gap: 2 },
  days: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  day: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { width: 30, height: 30, borderColor: colors.lineStrong },
  done: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
});
