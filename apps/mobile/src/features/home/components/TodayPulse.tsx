import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing, Text } from '@/design-system';
import { isOnline, useDevices } from '@/features/code';
import { todayProgress, useHabitsStore } from '@/features/habits';
import { taskCounts, useTasksStore } from '@/features/tasks';
import { formatTemp, useWeather } from '@/features/weather';

type Cell = { label: string; value: string };

/**
 * The day at a glance, under the greeting: one readout row of the numbers that matter. Cells
 * only appear once there is something real to show, so a fresh install sees a short row.
 */
export function TodayPulse() {
  const now = new Date();
  const weather = useWeather();
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const devices = useDevices();

  const cells: Cell[] = [];
  if (weather.data) cells.push({ label: 'Now', value: formatTemp(weather.data.current.temp) });
  cells.push({ label: 'Open', value: String(taskCounts(tasks, now).open) });
  if (habits.length > 0) {
    const { done, total } = todayProgress(habits, now);
    cells.push({ label: 'Habits', value: `${done}/${total}` });
  }
  const pcs = devices.data ?? [];
  if (pcs.length > 0) {
    cells.push({
      label: 'PCs',
      value: `${pcs.filter((d) => isOnline(d, now)).length}/${pcs.length}`,
    });
  }

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={cells.map((c) => `${c.label} ${c.value}`).join(', ')}
    >
      {cells.map((cell, index) => (
        <View key={cell.label} style={[styles.cell, index > 0 && styles.divided]}>
          <Text variant="label" tone="faint">
            {cell.label}
          </Text>
          <Text variant="dataSmall" numberOfLines={1}>
            {cell.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.sm + 2,
  },
  cell: { flex: 1, paddingHorizontal: spacing.md, gap: spacing.xxs },
  divided: { borderLeftWidth: 1, borderLeftColor: colors.line },
});
