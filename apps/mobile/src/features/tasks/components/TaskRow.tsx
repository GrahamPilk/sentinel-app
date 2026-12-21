import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text } from '@/design-system';

import type { Task } from '../logic/tasks';

type TaskRowProps = { task: Task; onToggle: () => void; onRemove?: () => void; compact?: boolean };

export function TaskRow({ task, onToggle, onRemove, compact }: TaskRowProps) {
  return (
    <View style={[styles.row, compact && styles.compact]}>
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={task.title}
        onPress={onToggle}
        hitSlop={8}
        style={[styles.box, task.done && styles.boxDone]}
      >
        {task.done ? <Icon name="checkmark" size={11} color={colors.bg} /> : null}
      </PressableScale>
      <Text
        variant={compact ? 'footnote' : 'body'}
        tone={task.done ? 'faint' : 'primary'}
        style={[styles.title, task.done && styles.struck]}
        numberOfLines={compact ? 1 : 3}
      >
        {task.title}
      </Text>
      {onRemove ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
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
  compact: { paddingVertical: 3, gap: spacing.sm },
  box: {
    width: 18,
    height: 18,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { backgroundColor: colors.nyxMint, borderColor: colors.nyxMint },
  title: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
});
