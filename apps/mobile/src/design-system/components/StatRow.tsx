import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '../tokens';

/** Lays stat tiles out two to a row at phone width. */
export function StatRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
