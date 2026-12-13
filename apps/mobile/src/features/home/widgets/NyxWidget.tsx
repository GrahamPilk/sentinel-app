import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';
import { editLine, NyxOrb, nyxLine, useTodaySignals } from '@/features/nyx';

import type { WidgetProps } from './types';

const seed = Date.now();

export function NyxWidget({ editing }: WidgetProps) {
  const { signals } = useTodaySignals();
  return (
    <View style={styles.row}>
      <NyxOrb size={44} />
      <Text variant="bodyStrong" style={styles.line} numberOfLines={3}>
        {editing ? editLine(seed) : nyxLine(signals)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  line: { flex: 1 },
});
