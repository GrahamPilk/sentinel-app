import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreferences } from '@/features/preferences';

import { askForCalendar, calendarAccess, fetchEvents } from '../api/calendarApi';
import { disconnectGoogle, fetchGoogleEvents, isGoogleConnected } from '../api/googleCalendarApi';
import { upcoming } from '../logic/calendar';

/**
 * 'granted' once the chosen source can be read: Google connected, or iPhone calendars allowed.
 * Screens and widgets only look at this, so they don't care which source it is.
 */
export function useCalendarAccess() {
  const source = usePreferences((s) => s.calendarSource);
  return useQuery({
    queryKey: ['calendar', 'access', source],
    queryFn: async () =>
      source === 'google'
        ? (await isGoogleConnected())
          ? ('granted' as const)
          : ('undetermined' as const)
        : calendarAccess(),
    staleTime: 60_000,
  });
}

export function useAskForCalendar() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: askForCalendar,
    onSuccess: (access) => client.setQueryData(['calendar', 'access', 'apple'], access),
  });
}

export function useDisconnectGoogle() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: disconnectGoogle,
    onSuccess: () => client.invalidateQueries({ queryKey: ['calendar'] }),
  });
}

export function useUpcomingEvents(days = 7) {
  const source = usePreferences((s) => s.calendarSource);
  const access = useCalendarAccess();
  return useQuery({
    queryKey: ['calendar', 'events', source, days],
    queryFn: () => (source === 'google' ? fetchGoogleEvents(days) : fetchEvents(days)),
    enabled: access.data === 'granted',
    select: (events) => upcoming(events),
    refetchInterval: 5 * 60_000,
  });
}
