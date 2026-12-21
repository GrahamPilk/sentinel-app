import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing, Text } from '@/design-system';

import { timeRange, type CalendarEvent } from '../logic/calendar';

export function EventRow({ event, compact }: { event: CalendarEvent; compact?: boolean }) {
  return (
    <View style={[styles.row, compact && styles.compact]}>
      <View style={[styles.bar, { backgroundColor: event.color ?? colors.lineStrong }]} />
      <View style={styles.text}>
        <Text variant={compact ? 'footnote' : 'bodyStrong'} numberOfLines={1}>
          {event.title}
        </Text>
        <Text variant={compact ? 'caption' : 'footnote'} tone="secondary" numberOfLines={1}>
          {[timeRange(event), compact ? null : event.location].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'stretch',
  },
  compact: { paddingVertical: 3, gap: spacing.sm },
  bar: { width: 3, borderRadius: radii.sm },
  text: { flex: 1, gap: 1 },
});
