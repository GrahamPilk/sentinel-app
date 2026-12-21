import { Card, EmptyState, Screen, Text } from '@/design-system';

import { CalendarPrompt } from '../components/CalendarPrompt';
import { EventRow } from '../components/EventRow';
import { useCalendarAccess, useUpcomingEvents } from '../hooks/useCalendar';
import { groupByDay } from '../logic/calendar';

export function CalendarScreen() {
  const access = useCalendarAccess();
  const events = useUpcomingEvents(14);
  const groups = groupByDay(events.data ?? []);

  return (
    <Screen
      eyebrow="Next 14 days"
      title="Calendar"
      onRefresh={() => void events.refetch()}
      refreshing={events.isRefetching}
    >
      {access.data !== 'granted' ? (
        <Card>
          <CalendarPrompt />
        </Card>
      ) : events.error ? (
        <Card>
          <Text tone="danger">{"Couldn't read your calendars. Pull to try again."}</Text>
        </Card>
      ) : groups.length === 0 && events.isSuccess ? (
        <Card>
          <EmptyState title="Nothing coming up" body="Enjoy it." />
        </Card>
      ) : (
        groups.map((group) => (
          <Card key={group.label} label={group.label}>
            {group.events.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </Card>
        ))
      )}
    </Screen>
  );
}
