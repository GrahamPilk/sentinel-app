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
  Text,
} from '@/design-system';

import { TaskRow } from '../components/TaskRow';
import { taskCounts, visibleTasks } from '../logic/tasks';
import { deleteTask, useTasksStore } from '../store/tasksStore';

export function TasksScreen() {
  const { tasks, add, toggle } = useTasksStore();
  const [draft, setDraft] = useState('');
  const list = visibleTasks(tasks);
  const counts = taskCounts(tasks);

  const submit = () => {
    if (add(draft)) setDraft('');
  };

  return (
    <Screen eyebrow={`${counts.open} open · ${counts.doneToday} done today`} title="Tasks">
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={submit}
          placeholder="Add a task"
          placeholderTextColor={colors.faint}
          selectionColor={colors.nyx}
          returnKeyType="done"
          blurOnSubmit={false}
          accessibilityLabel="New task"
          style={styles.input}
        />
        <IconButton icon="plus" label="Add task" onPress={submit} size={44} />
      </View>
      <Card>
        {list.length === 0 ? (
          <EmptyState title="Nothing on your list" body="Add what you want done today." />
        ) : (
          list.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={() => toggle(task.id)}
              onRemove={() => deleteTask(task.id)}
            />
          ))
        )}
      </Card>
      <Text variant="caption" tone="faint">
        Done tasks clear at midnight. Tasks stay on this phone for now.
      </Text>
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
