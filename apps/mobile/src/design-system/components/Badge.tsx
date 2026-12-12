import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../tokens';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'accent' | 'ok' | 'warn';

const dot: Record<BadgeTone, string> = {
  neutral: colors.muted,
  accent: colors.nyx,
  ok: colors.ok,
  warn: colors.warn,
};

/** A small mono pill with a status dot, such as "PRO" or "ONLINE". */
export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  return (
    <View style={styles.badge}>
      <View style={[styles.dot, { backgroundColor: dot[tone] }]} />
      <Text variant="label" tone={tone === 'accent' ? 'accent' : 'secondary'}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
