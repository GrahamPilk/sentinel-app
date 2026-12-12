import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../tokens';
import { Text } from './Text';

type StatTileProps = {
  label: string;
  value: string;
  /** Small line under the value, such as "this week". */
  hint?: string;
  /** Draws the value in nyx. Use for at most one tile per screen. */
  emphasis?: boolean;
};

/** One number with a mono label. Numbers are mono so columns line up. */
export function StatTile({ label, value, hint, emphasis }: StatTileProps) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="label" tone="secondary">
        {label}
      </Text>
      <Text variant="data" tone={emphasis ? 'accent' : 'primary'} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text variant="footnote" tone="secondary" numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 140,
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
});
