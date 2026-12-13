import { useId, useState } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { colors, spacing } from '../tokens';
import { Text } from './Text';

export type TrendSeries = {
  values: readonly number[];
  color: ColorValue;
  /** area = a line with a soft fill under it; bars = one column per point. */
  kind: 'line' | 'area' | 'bars';
  /** Fixed range, such as [0, 100] for a percentage. Defaults to the data's own range. */
  domain?: readonly [number, number];
};

type TrendChartProps = {
  series: readonly TrendSeries[];
  height: number;
  /** x-axis labels, one per point; only every `labelEvery`th is drawn. */
  labels?: readonly string[];
  labelEvery?: number;
  /** Read out by VoiceOver, since the drawing itself says nothing. */
  accessibilityLabel: string;
};

const PAD_Y = 4;

/**
 * A small dashboard chart: faint gridlines, one or more series, each scaled to its own range so
 * temperature and a percentage can share the frame. No animation.
 */
export function TrendChart({
  series,
  height,
  labels,
  labelEvery = 3,
  accessibilityLabel,
}: TrendChartProps) {
  const [width, setWidth] = useState(0);
  const gradientBase = useId().replace(/:/g, '');
  const count = Math.max(0, ...series.map((s) => s.values.length));
  const step = count > 1 ? width / (count - 1) : width;
  const plotH = height - PAD_Y * 2;

  const y = (value: number, [min, max]: readonly [number, number]) =>
    PAD_Y + plotH - ((value - min) / (max - min || 1)) * plotH;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && count > 0 ? (
          <Svg width={width} height={height}>
            <Defs>
              {series.map((s, i) => (
                <LinearGradient key={i} id={`${gradientBase}${i}`} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={s.color} stopOpacity={0.28} />
                  <Stop offset="1" stopColor={s.color} stopOpacity={0} />
                </LinearGradient>
              ))}
            </Defs>
            {[0.25, 0.5, 0.75].map((f) => (
              <Line
                key={f}
                x1={0}
                x2={width}
                y1={PAD_Y + plotH * f}
                y2={PAD_Y + plotH * f}
                stroke={colors.line}
                strokeWidth={1}
                strokeDasharray="2 4"
              />
            ))}
            {series.map((s, i) => {
              const domain = s.domain ?? rangeOf(s.values);
              if (s.kind === 'bars') {
                const barW = Math.max(2, step * 0.45);
                return s.values.map((v, j) => {
                  const top = y(v, domain);
                  return (
                    <Rect
                      key={`${i}-${j}`}
                      x={j * step - barW / 2}
                      y={top}
                      width={barW}
                      height={Math.max(0, PAD_Y + plotH - top)}
                      rx={1}
                      fill={s.color}
                      opacity={0.55}
                    />
                  );
                });
              }
              const points = s.values.map((v, j) => [j * step, y(v, domain)] as const);
              const line = points.map(([px, py], j) => `${j ? 'L' : 'M'}${px},${py}`).join(' ');
              const first = points[0];
              return (
                <G key={i}>
                  {s.kind === 'area' ? (
                    <Path
                      d={`${line} L${(points.length - 1) * step},${height} L0,${height} Z`}
                      fill={`url(#${gradientBase}${i})`}
                    />
                  ) : null}
                  <Path
                    d={line}
                    stroke={s.color}
                    strokeWidth={1.75}
                    fill="none"
                    strokeLinejoin="round"
                  />
                  {first ? <Circle cx={first[0]} cy={first[1]} r={2.5} fill={s.color} /> : null}
                </G>
              );
            })}
          </Svg>
        ) : null}
      </View>
      {labels ? (
        <View style={styles.labels}>
          {labels.map((label, i) =>
            i % labelEvery === 0 ? (
              <Text
                key={i}
                variant="label"
                tone="faint"
                style={[styles.label, { left: Math.min(Math.max(0, i * step - 20), width - 40) }]}
                numberOfLines={1}
              >
                {label}
              </Text>
            ) : null,
          )}
        </View>
      ) : null}
    </View>
  );
}

function rangeOf(values: readonly number[]): [number, number] {
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) return [0, 1];
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  // A little headroom so the line never touches the frame.
  const pad = (max - min) * 0.15 || 1;
  return [min - pad, max + pad];
}

const styles = StyleSheet.create({
  labels: { height: 16, marginTop: spacing.xs },
  label: { position: 'absolute', width: 40, textAlign: 'center' },
});
