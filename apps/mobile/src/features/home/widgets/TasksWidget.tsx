import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';
import { TaskRow, taskCounts, useTasksStore, visibleTasks } from '@/features/tasks';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

const ROWS = { strip: 0, small: 0, wide: 3, large: 8 } as const;

export function TasksWidget({ size }: WidgetProps) {
  const tasks = useTasksStore((s) => s.tasks);
  const toggle = useTasksStore((s) => s.toggle);
  const now = new Date();
  const counts = taskCounts(tasks, now);
  const shown = visibleTasks(tasks, now).slice(0, ROWS[size]);

  if (tasks.length === 0) return <Hint title="Nothing on the list" body="Tap to add a task." />;
  if (size === 'small') {
    return (
      <View style={styles.small}>
        <Text variant="data">{counts.open}</Text>
        <Text variant="caption" tone="secondary">
          open · {counts.doneToday} done today
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.list}>
      {shown.map((task) => (
        <TaskRow key={task.id} task={task} compact onToggle={() => toggle(task.id)} />
      ))}
      {counts.open === 0 ? (
        <Text variant="caption" tone="success">
          All clear today.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  small: { flex: 1, justifyContent: 'flex-end' },
  list: { gap: spacing.xxs },
});
