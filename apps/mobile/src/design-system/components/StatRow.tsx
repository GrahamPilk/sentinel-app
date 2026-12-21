import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii } from '../tokens';

/**
 * One panel of stats split by hairlines, like a dashboard readout: two to a row at phone width.
 * The inner view sits 1px up and left so the first row and column's dividers hide under the edge.
 */
export function StatRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.panel}>
      <View style={styles.grid}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -1, marginTop: -1 },
});
