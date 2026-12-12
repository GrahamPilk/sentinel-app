import { Image, StyleSheet, View } from 'react-native';

import { colors, radii, spacing, Text } from '@/design-system';

const mark = require('../../../../assets/mark.png');

/** Nyx's line for today. Her magenta is the one accent on the screen. */
export function NyxCard({ line }: { line: string }) {
  return (
    <View style={styles.card} accessible accessibilityLabel={`Nyx says: ${line}`}>
      <Image source={mark} style={styles.mark} resizeMode="contain" />
      <View style={styles.text}>
        <Text variant="label" tone="accent">
          Nyx
        </Text>
        <Text variant="bodyStrong">{line}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderLeftColor: colors.nyx,
    borderWidth: 1,
    borderLeftWidth: 2,
    borderRadius: radii.md,
    padding: spacing.lg,
  },
  mark: { width: 36, height: 36 },
  text: { flex: 1, gap: spacing.xs },
});
