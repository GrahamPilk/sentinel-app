import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';
import { editLine, NyxOrb, nyxLine, useTodaySignals } from '@/features/nyx';

import type { WidgetProps } from './types';

const seed = Date.now();

/** Nyx's read on the day. As a strip it is one slim line: small orb, two lines of text at most. */
export function NyxWidget({ size, editing }: WidgetProps) {
  const { signals } = useTodaySignals();
  const strip = size === 'strip';
  return (
    <View style={[styles.row, strip && styles.stripRow]}>
      <NyxOrb size={strip ? 28 : 44} />
      <Text
        variant={strip ? 'body' : 'bodyStrong'}
        style={styles.line}
        numberOfLines={strip ? 2 : 3}
      >
        {editing ? editLine(seed) : nyxLine(signals)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stripRow: { gap: spacing.sm + 2, paddingRight: spacing.xl },
  line: { flex: 1 },
});
