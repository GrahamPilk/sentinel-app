import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '../tokens';
import { Text } from './Text';

type CardProps = {
  /** Small mono label above the content. */
  label?: string;
  right?: ReactNode;
  children: ReactNode;
  style?: ViewStyle;
  /** Drops the inner padding, for cards that hold list rows. */
  flush?: boolean;
};

/** A flat panel with a 1px border: no shadow, no gradient. */
export function Card({ label, right, children, style, flush }: CardProps) {
  return (
    <View style={[styles.card, flush && styles.flush, style]}>
      {label || right ? (
        <View style={[styles.header, flush && styles.flushHeader]}>
          {label ? (
            <Text variant="label" tone="secondary">
              {label}
            </Text>
          ) : (
            <View />
          )}
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  flush: { padding: 0, gap: 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  flushHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
});
