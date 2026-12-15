import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '../tokens';
import { Text } from './Text';

type StatTileProps = {
  label: string;
  value: string;
  /** Small line under the value, such as "this week". */
  hint?: string;
  /** Draws the value in nyx. Use for at most one tile per screen. */
  emphasis?: boolean;
};

/** One cell of a StatRow: a mono label, the number, a hint. Numbers are mono so columns line up. */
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
        <Text variant="caption" tone="faint" numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: '50%',
    borderColor: colors.line,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    gap: spacing.xxs,
  },
});
