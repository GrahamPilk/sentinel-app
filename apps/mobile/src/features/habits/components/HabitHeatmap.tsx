import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing, Text } from '@/design-system';

import { dayKey, heatmapWeeks, type Habit } from '../logic/habits';

const GAP = 3;
const DAY_LABELS = ['', 'M', '', 'W', '', 'F', ''];

/**
 * A GitHub-style year-ish grid for one habit: a column per week, today bottom right. As many
 * weeks as fit the width, up to `maxWeeks`.
 */
export function HabitHeatmap({ habit, maxWeeks = 26 }: { habit: Habit; maxWeeks?: number }) {
  const [width, setWidth] = useState(0);
  const cell = 14;
  const gutter = 16;
  const weeks = Math.max(1, Math.min(maxWeeks, Math.floor((width - gutter) / (cell + GAP))));
  const today = new Date();
  const todayKey = dayKey(today);
  const done = new Set(habit.done);
  const grid = heatmapWeeks(weeks, today);
  const count = grid.flat().filter((d) => d && done.has(dayKey(d))).length;

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${habit.name}: done ${count} of the last ${weeks} weeks' days`}
    >
      {width > 0 ? (
        <>
          <View style={[styles.months, { marginLeft: gutter }]}>
            {grid.map((week, i) => {
              const first = week[0];
              const showMonth = first && (i === 0 || first.getDate() <= 7);
              return (
                <View key={i} style={{ width: cell + GAP }}>
                  {showMonth && i < grid.length - 1 ? (
                    <Text variant="label" tone="faint" style={styles.month} numberOfLines={1}>
                      {first.toLocaleDateString(undefined, { month: 'short' })}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
          <View style={styles.row}>
            <View style={{ width: gutter, gap: GAP }}>
              {DAY_LABELS.map((label, i) => (
                <Text key={i} variant="label" tone="faint" style={{ height: cell, fontSize: 9 }}>
                  {label}
                </Text>
              ))}
            </View>
            {grid.map((week, i) => (
              <View key={i} style={{ gap: GAP, marginRight: GAP }}>
                {week.map((date, d) => {
                  if (!date) return <View key={d} style={{ width: cell, height: cell }} />;
                  const key = dayKey(date);
                  return (
                    <View
                      key={d}
                      style={[
                        styles.cell,
                        { width: cell, height: cell },
                        done.has(key) && styles.done,
                        key === todayKey && styles.today,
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
  month: { fontSize: 9, width: 40 },
  row: { flexDirection: 'row' },
  cell: { borderRadius: 3, backgroundColor: colors.panelHigh },
  done: { backgroundColor: colors.nyxMint },
  today: { borderWidth: 1, borderColor: colors.fg },
});
