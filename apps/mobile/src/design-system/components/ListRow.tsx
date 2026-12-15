import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '../tokens';
import { Text } from './Text';

type ListRowProps = {
  title: string;
  subtitle?: string;
  /** Mono text on the right, such as a time or a number. */
  detail?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  /** Hides the top border on the first row of a card. */
  first?: boolean;
  accessibilityHint?: string;
};

export function ListRow({
  title,
  subtitle,
  detail,
  left,
  right,
  onPress,
  first,
  accessibilityHint,
}: ListRowProps) {
  const content = (
    <View style={[styles.row, !first && styles.divider]}>
      {left}
      <View style={styles.text}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="footnote" tone="secondary" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {detail ? (
        <Text variant="mono" tone="secondary">
          {detail}
        </Text>
      ) : null}
      {right}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: colors.line },
  text: { flex: 1, gap: spacing.xxs },
  pressed: { opacity: 0.7 },
});
