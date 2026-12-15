import { StyleSheet, View } from 'react-native';

import { PlanetSpinner } from '../planet/Planet';
import { spacing } from '../tokens';
import { Text } from './Text';

/** Waiting on data: the planet spinning, with an optional line under it. */
export function Loading({ label, size = 48 }: { label?: string; size?: number }) {
  return (
    <View style={styles.wrap}>
      <PlanetSpinner size={size} label={label ?? 'Loading'} />
      {label ? (
        <Text variant="caption" tone="faint">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
});
