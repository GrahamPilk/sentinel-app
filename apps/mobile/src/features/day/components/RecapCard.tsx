import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrandMark, colors, constellation, Planet, radii, spacing, Text } from '@/design-system';

import { daySeed, type WeekRecap } from '../logic/day';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function range(from: Date, to: Date): string {
  const last = new Date(to.getTime() - 1);
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `${fmt(from)} – ${fmt(last)}`;
}

/** The week on one card, made to be shared as an image: the week's constellation and its numbers. */
export function RecapCard({
  recap,
  ref,
}: {
  recap: WeekRecap;
  ref?: Ref<ComponentRef<typeof View>>;
}) {
  const most = Math.max(1, ...recap.perDay);
  const lit = constellation(Math.min(recap.total, 120), daySeed(recap.from));
  const stats = [
    { label: 'Done', value: String(recap.total) },
    { label: 'Tasks', value: String(recap.tasksDone) },
    { label: 'Habits', value: `${recap.habitRate}%` },
    { label: 'Workouts', value: String(recap.workouts) },
  ];
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.head}>
        <View>
          <Text variant="label" tone="faint">
            Week in review
          </Text>
          <Text variant="title">{range(recap.from, recap.to)}</Text>
        </View>
        <BrandMark width={44} />
      </View>
      <View style={styles.planet}>
        <Planet
          size={260}
          lit={lit}
          hold={lit}
          label={`This week's constellation: ${recap.total} things done`}
        />
      </View>
      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={styles.stat}>
            <Text variant="data">{s.value}</Text>
            <Text variant="label" tone="faint">
              {s.label}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.bars}>
        {recap.perDay.map((count, i) => {
          const day = new Date(recap.from.getTime() + i * 86_400_000);
          return (
            <View key={day.toDateString()} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: `${(count / most) * 100}%` }]} />
              </View>
              <Text variant="label" tone="faint">
                {DAYS[day.getDay()]}
              </Text>
            </View>
          );
        })}
      </View>
      <Text variant="caption" tone="faint" style={styles.foot}>
        {recap.bestDay
          ? `Best day: ${recap.bestDay.date.toLocaleDateString(undefined, { weekday: 'long' })}, ${recap.bestDay.count} done`
          : 'A quiet week.'}
        {recap.workoutMinutes ? ` · ${recap.workoutMinutes} min training` : ''}
        {recap.doses ? ` · ${recap.doses} doses` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  planet: { alignItems: 'center', marginVertical: -spacing.xl },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, gap: 2 },
  bars: { flexDirection: 'row', gap: 6, height: 64 },
  barCol: { flex: 1, gap: 4, alignItems: 'center' },
  barTrack: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'flex-end',
    borderRadius: 2,
    backgroundColor: colors.panel,
  },
  barFill: { borderRadius: 2, backgroundColor: colors.nyxMint },
  foot: { textAlign: 'center' },
});
