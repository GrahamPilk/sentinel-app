import { StyleSheet, View } from 'react-native';

import { colors } from '@/design-system';

/** A thin progress bar, neutral until the goal is reached, then mint. */
export function GoalBar({ value, height = 6 }: { value: number; height?: number }) {
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View
        style={[
          styles.fill,
          { width: `${Math.round(value * 100)}%`, borderRadius: height / 2 },
          value >= 1 && styles.done,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.panelHigh, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.muted },
  done: { backgroundColor: colors.nyxMint },
});
