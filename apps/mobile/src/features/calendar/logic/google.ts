import type { CalendarEvent } from './calendar';

/** The one Google scope the app asks for: read calendars and events, nothing else. */
export const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';

export { googleRedirectUri, needsRefresh } from '@/lib/google/oauth';

type GoogleCalendarItem = {
  id: string;
  summary?: string;
  summaryOverride?: string;
  backgroundColor?: string;
  selected?: boolean;
  hidden?: boolean;
};

/** Calendars the user shows in Google Calendar itself. */
export function visibleCalendars(raw: { items?: GoogleCalendarItem[] }): GoogleCalendarItem[] {
  return (raw.items ?? []).filter((c) => c.selected !== false && !c.hidden);
}

type GoogleEvent = {
  id: string;
  status?: string;
  summary?: string;
  location?: string;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
};

/** Google's event shape to ours. All-day dates are local midnights; cancelled events drop out. */
export function parseGoogleEvents(
  raw: { items?: GoogleEvent[] },
  calendar: GoogleCalendarItem,
): CalendarEvent[] {
  return (raw.items ?? []).flatMap((e) => {
    if (e.status === 'cancelled' || !e.start || !e.end) return [];
    const allDay = Boolean(e.start.date);
    const start = allDay ? new Date(`${e.start.date}T00:00`) : new Date(e.start.dateTime ?? '');
    const end = allDay ? new Date(`${e.end.date}T00:00`) : new Date(e.end.dateTime ?? '');
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
    return [
      {
        id: `g:${calendar.id}:${e.id}`,
        title: e.summary || 'Busy',
        start,
        end,
        allDay,
        location: e.location || null,
        color: calendar.backgroundColor ?? null,
        calendarName: calendar.summaryOverride ?? calendar.summary ?? 'Google',
      },
    ];
  });
}
