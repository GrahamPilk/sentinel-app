import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, Text } from '@/design-system';

/** Today's readiness as a flat three-quarter ring, open at the bottom, with the score inside. */
export function ReadinessRing({ score, size = 96 }: { score: number | null; size?: number }) {
  const stroke = Math.max(4, Math.round(size / 16));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const arc = circumference * 0.75;
  const filled = arc * ((score ?? 0) / 100);
  const tone =
    score === null
      ? colors.line
      : score >= 75
        ? colors.nyxMint
        : score >= 50
          ? colors.warn
          : colors.error;
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityLabel={score === null ? 'Readiness: no data' : `Readiness ${score} of 100`}
    >
      <Svg width={size} height={size} style={styles.ring}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.line}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${arc} ${circumference}`}
          strokeLinecap="butt"
        />
        {score !== null ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={tone}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${filled} ${circumference}`}
            strokeLinecap="butt"
          />
        ) : null}
      </Svg>
      <View style={styles.center}>
        <Text variant={size >= 90 ? 'data' : 'dataSmall'}>{score ?? '—'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Start the arc at the bottom left so the gap sits at the bottom.
  ring: { transform: [{ rotate: '135deg' }] },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
