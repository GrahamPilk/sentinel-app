import { StyleSheet, View } from 'react-native';

import { colors, spacing, Text } from '@/design-system';
import {
  startsIn,
  useCalendarAccess,
  useUpcomingEvents,
  type CalendarEvent,
} from '@/features/calendar';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

const COUNT = { strip: 1, small: 1, wide: 2, large: 6 } as const;

export function CalendarWidget({ size }: WidgetProps) {
  const access = useCalendarAccess();
  const events = useUpcomingEvents(3);
  if (access.data !== 'granted')
    return <Hint title="Your calendar" body="Tap to connect. Google works too." />;
  const next = (events.data ?? []).slice(0, COUNT[size]);
  if (next.length === 0)
    return <Hint title="Nothing coming up" body="Next three days are clear." />;
  return (
    <View style={styles.list}>
      {next.map((event, index) => (
        <EventLine key={event.id} event={event} big={index === 0 && size === 'small'} />
      ))}
    </View>
  );
}

function EventLine({ event, big }: { event: CalendarEvent; big: boolean }) {
  return (
    <View style={styles.event}>
      <View style={[styles.dot, event.color ? { backgroundColor: event.color } : null]} />
      <View style={styles.flex}>
        <Text variant={big ? 'heading' : 'footnote'} numberOfLines={big ? 2 : 1}>
          {event.title}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {event.allDay ? 'All day' : startsIn(event)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, justifyContent: 'flex-end', gap: spacing.sm },
  event: { flexDirection: 'row', gap: spacing.sm },
  dot: { width: 3, borderRadius: 2, backgroundColor: colors.muted },
  flex: { flex: 1 },
});
