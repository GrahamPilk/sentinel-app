import { StyleSheet, View } from 'react-native';

import { constellation, Planet, spacing, Text } from '@/design-system';

import { useDayTally } from '../hooks/useDay';

/**
 * Your day as a constellation: every task, habit, workout or dose done today lights a point on
 * the planet in mint, joined into one shape that's new every day and grows as you go.
 */
export function DayWidget({ size }: { size: 'wide' | 'large' | string }) {
  const { done, planned, seed } = useDayTally();
  const lit = constellation(done.length, seed);
  const big = size === 'large';
  return (
    <View style={[styles.wrap, big && styles.big]}>
      <Planet
        size={big ? 230 : 112}
        lit={lit}
        hold={lit}
        label={`Your day: ${done.length} done of ${planned}`}
      />
      <View style={[styles.text, big && styles.textBig]}>
        <Text variant="data">
          {done.length}
          <Text variant="dataSmall" tone="faint">
            {' '}
            / {planned}
          </Text>
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={2}>
          {done.length === 0
            ? 'Nothing lit yet. Finish something.'
            : done.length >= planned
              ? 'Everything’s lit. Nice.'
              : `${planned - done.length} still dark`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'center', marginVertical: -spacing.md },
  big: { flexDirection: 'column', marginVertical: -spacing.lg },
  text: { flex: 1, gap: spacing.xxs },
  textBig: { flex: 0, alignItems: 'center' },
});
