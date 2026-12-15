import { googleGrant } from '@/lib/google';

import type { CalendarEvent } from '../logic/calendar';
import { parseGoogleEvents, visibleCalendars } from '../logic/google';

export const googleCalendar = googleGrant('sentinel.google.calendar', 'Google Calendar');

export const isGoogleConnected = googleCalendar.isConnected;
export const disconnectGoogle = googleCalendar.disconnect;
const accessToken = googleCalendar.accessToken;

async function getJson<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Google Calendar answered ${response.status}.`);
  return (await response.json()) as T;
}

/** Events from every calendar shown in Google Calendar, read straight from Google on the phone. */
export async function fetchGoogleEvents(days: number): Promise<CalendarEvent[]> {
  const token = await accessToken();
  const base = 'https://www.googleapis.com/calendar/v3';
  const list = visibleCalendars(
    await getJson<Parameters<typeof visibleCalendars>[0]>(
      `${base}/users/me/calendarList?minAccessRole=reader`,
      token,
    ),
  );
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + days);
  const params = new URLSearchParams({
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '100',
  });
  const perCalendar = await Promise.all(
    list.map(async (calendar) =>
      parseGoogleEvents(
        await getJson<Parameters<typeof parseGoogleEvents>[0]>(
          `${base}/calendars/${encodeURIComponent(calendar.id)}/events?${params.toString()}`,
          token,
        ),
        calendar,
      ),
    ),
  );
  return perCalendar.flat();
}
