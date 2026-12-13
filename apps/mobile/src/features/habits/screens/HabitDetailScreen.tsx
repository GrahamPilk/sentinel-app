import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  colors,
  EmptyState,
  gutter,
  SegmentedControl,
  spacing,
  StatTile,
  Text,
} from '@/design-system';

import { HabitHeatmap } from '../components/HabitHeatmap';
import { AUTO_LABEL, bestStreak, completionRate, streak, type HabitAuto } from '../logic/habits';
import { useHabitsStore } from '../store/habitsStore';

type AutoChoice = HabitAuto | 'manual';

const choices = [
  { value: 'manual', label: 'Manual' },
  { value: 'lift', label: 'Talos' },
  { value: 'peppers', label: 'Peppers' },
] as const;

/** One habit: its heatmap, streaks, and where it can tick itself off from. */
export function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useHabitsStore((s) => s.habits.find((h) => h.id === id));
  const setAuto = useHabitsStore((s) => s.setAuto);
  const remove = useHabitsStore((s) => s.remove);

  if (!habit) return <EmptyState title="That habit is gone" body="Deleted, or never was." />;
  const rate = Math.round(completionRate(habit, 30) * 100);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.titles}>
        <Text variant="label" tone="secondary">
          Habit
        </Text>
        <Text variant="title" accessibilityRole="header">
          {habit.name}
        </Text>
      </View>
      <View style={styles.tiles}>
        <StatTile label="Streak" value={String(streak(habit))} hint="days" emphasis />
        <StatTile label="Best" value={String(bestStreak(habit))} hint="days" />
        <StatTile label="30 days" value={`${rate}%`} hint="done" />
        <StatTile label="Total" value={String(habit.done.length)} hint="days" />
      </View>
      <Card label="History">
        <HabitHeatmap habit={habit} />
      </Card>
      <Card label="Auto-complete">
        <SegmentedControl<AutoChoice>
          segments={choices}
          value={habit.auto ?? 'manual'}
          onChange={(value) => setAuto(habit.id, value === 'manual' ? null : value)}
        />
        <Text variant="footnote" tone="secondary">
          {habit.auto
            ? `Ticks itself off on any day with a ${AUTO_LABEL[habit.auto]}, back as far as that app has synced. You can still tick it yourself.`
            : 'You tick it off. Pick Talos to count workouts, or Peppers to count logged doses.'}
        </Text>
      </Card>
      <Button
        label="Delete habit"
        variant="secondary"
        onPress={() => {
          remove(habit.id);
          router.back();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { padding: gutter, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  titles: { gap: spacing.xs },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
