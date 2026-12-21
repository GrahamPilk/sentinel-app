import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  Card,
  colors,
  EmptyState,
  fontFamilies,
  IconButton,
  radii,
  Screen,
  spacing,
} from '@/design-system';

import { HabitRow } from '../components/HabitRow';
import { todayProgress } from '../logic/habits';
import { deleteHabit, useHabitsStore } from '../store/habitsStore';

export function HabitsScreen() {
  const { habits, add, toggle } = useHabitsStore();
  const [draft, setDraft] = useState('');
  const progress = todayProgress(habits);
  const submit = () => {
    if (add(draft)) setDraft('');
  };

  return (
    <Screen eyebrow={`${progress.done} of ${progress.total} today`} title="Habits">
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={submit}
          placeholder="New habit, like Read 20 minutes"
          placeholderTextColor={colors.faint}
          selectionColor={colors.nyx}
          returnKeyType="done"
          accessibilityLabel="New habit"
          style={styles.input}
        />
        <IconButton icon="plus" label="Add habit" onPress={submit} size={44} />
      </View>
      <Card>
        {habits.length === 0 ? (
          <EmptyState
            title="No habits yet"
            body="Add one and tap today's square when it's done. Tap a name for its heatmap and auto-complete."
          />
        ) : (
          habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              days={7}
              onToggle={(date) => toggle(habit.id, date)}
              onRemove={() => deleteHabit(habit.id)}
              onOpen={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
            />
          ))
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  composer: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  input: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    color: colors.fg,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
  },
});
