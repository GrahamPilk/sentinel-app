import { useQueryClient } from '@tanstack/react-query';

import { useGoogleAuth } from '@/lib/google';

import { googleCalendar } from '../api/googleCalendarApi';
import { GOOGLE_CALENDAR_SCOPE } from '../logic/google';

const SCOPES = [GOOGLE_CALENDAR_SCOPE];

/** Google sign-in for the calendar, read-only scope (see useGoogleAuth). */
export function useGoogleConnect() {
  const client = useQueryClient();
  return useGoogleAuth(googleCalendar, SCOPES, () => {
    void client.invalidateQueries({ queryKey: ['calendar'] });
  });
}
