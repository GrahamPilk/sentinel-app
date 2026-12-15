import * as Calendar from 'expo-calendar/legacy';

import type { CalendarEvent } from '../logic/calendar';

export type CalendarAccess = 'granted' | 'denied' | 'undetermined';

export async function calendarAccess(): Promise<CalendarAccess> {
  const { status } = await Calendar.getCalendarPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

export async function askForCalendar(): Promise<CalendarAccess> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  return status === 'granted' ? 'granted' : 'denied';
}

/**
 * Reads events from the iPhone's calendars, which include Google, iCloud and Outlook accounts
 * added in iOS Settings. This needs no Google sign-in or Google review, and events never leave
 * the phone.
 */
export async function fetchEvents(days: number): Promise<CalendarEvent[]> {
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  if (calendars.length === 0) return [];
  const names = new Map(calendars.map((c) => [c.id, c]));
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + days);
  const events = await Calendar.getEventsAsync(
    calendars.map((c) => c.id),
    start,
    end,
  );
  return events.map((e) => ({
    id: `${e.id}:${String(e.startDate)}`,
    title: e.title || 'Busy',
    start: new Date(e.startDate),
    end: new Date(e.endDate),
    allDay: e.allDay ?? false,
    location: e.location || null,
    color: names.get(e.calendarId)?.color ?? null,
    calendarName: names.get(e.calendarId)?.title ?? '',
  }));
}
