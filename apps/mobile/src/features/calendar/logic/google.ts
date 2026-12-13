import type { CalendarEvent } from './calendar';

/** The one Google scope the app asks for: read calendars and events, nothing else. */
export const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';

export const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

/**
 * An iOS OAuth client id looks like 123-abc.apps.googleusercontent.com; Google sends the user
 * back to the reversed id as a URL scheme.
 */
export function googleRedirectUri(clientId: string): string {
  const reversed = clientId.split('.').reverse().join('.');
  return `${reversed}:/oauthredirect`;
}

export type GoogleTokens = { accessToken: string; refreshToken: string | null; expiresAt: number };

/** Refresh a minute early so a request never goes out with a token about to expire. */
export function needsRefresh(tokens: GoogleTokens, now = Date.now()): boolean {
  return tokens.expiresAt - 60_000 <= now;
}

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
