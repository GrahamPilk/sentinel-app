import { useState } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { colors, spacing } from '../tokens';
import { heatmapWeeks } from '../utils/heatmap';
import { Text } from './Text';

type ActivityHeatmapProps = {
  /** 0 = nothing that day, up to `levels` = the most. */
  levelFor: (date: Date) => number;
  levels?: number;
  color?: ColorValue;
  maxWeeks?: number;
  accessibilityLabel: string;
};

const GAP = 3;
const CELL = 14;
const GUTTER = 16;
const DAY_LABELS = ['', 'M', '', 'W', '', 'F', ''];

/**
 * A GitHub-style grid: a column per week, today bottom right, as many weeks as fit the width.
 * Flat cells, shaded by level in one color. No animation.
 */
export function ActivityHeatmap({
  levelFor,
  levels = 1,
  color = colors.nyxMint,
  maxWeeks = 26,
  accessibilityLabel,
}: ActivityHeatmapProps) {
  const [width, setWidth] = useState(0);
  const weeks = Math.max(1, Math.min(maxWeeks, Math.floor((width - GUTTER) / (CELL + GAP))));
  const today = new Date();
  const todayString = today.toDateString();
  const grid = heatmapWeeks(weeks, today);

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      {width > 0 ? (
        <>
          <View style={[styles.months, { marginLeft: GUTTER }]}>
            {grid.map((week, i) => {
              const first = week[0];
              const show = first && i < grid.length - 2 && (i === 0 || first.getDate() <= 7);
              return (
                <View key={i} style={styles.monthSlot}>
                  {show ? (
                    <Text variant="label" tone="faint" style={styles.month} numberOfLines={1}>
                      {first.toLocaleDateString(undefined, { month: 'short' })}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
          <View style={styles.row}>
            <View style={styles.dayLabels}>
              {DAY_LABELS.map((label, i) => (
                <Text key={i} variant="label" tone="faint" style={styles.dayLabel}>
                  {label}
                </Text>
              ))}
            </View>
            {grid.map((week, i) => (
              <View key={i} style={styles.week}>
                {week.map((date, d) => {
                  if (!date) return <View key={d} style={styles.cell} />;
                  const level = Math.min(levels, Math.max(0, levelFor(date)));
                  return (
                    <View
                      key={d}
                      style={[
                        styles.cell,
                        styles.empty,
                        level > 0 && {
                          backgroundColor: color,
                          opacity: 0.35 + (0.65 * level) / levels,
                        },
                        date.toDateString() === todayString && styles.today,
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  months: { flexDirection: 'row', height: 14, marginBottom: spacing.xs },
  monthSlot: { width: CELL + GAP, overflow: 'visible' },
  month: { fontSize: 9, width: 40 },
  row: { flexDirection: 'row' },
  dayLabels: { width: GUTTER, gap: GAP },
  dayLabel: { height: CELL, fontSize: 9, lineHeight: CELL },
  week: { gap: GAP, marginRight: GAP },
  cell: { width: CELL, height: CELL, borderRadius: 3 },
  empty: { backgroundColor: colors.panelHigh },
  today: { borderWidth: 1, borderColor: colors.fg },
});
