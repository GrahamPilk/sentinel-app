import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { askForCalendar, calendarAccess, fetchEvents } from '../api/calendarApi';
import { upcoming } from '../logic/calendar';

export function useCalendarAccess() {
  return useQuery({ queryKey: ['calendar', 'access'], queryFn: calendarAccess, staleTime: 60_000 });
}

export function useAskForCalendar() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: askForCalendar,
    onSuccess: (access) => client.setQueryData(['calendar', 'access'], access),
  });
}

export function useUpcomingEvents(days = 7) {
  const access = useCalendarAccess();
  return useQuery({
    queryKey: ['calendar', 'events', days],
    queryFn: () => fetchEvents(days),
    enabled: access.data === 'granted',
    select: (events) => upcoming(events),
    refetchInterval: 5 * 60_000,
  });
}
