import {
  googleRedirectUri,
  needsRefresh,
  parseGoogleEvents,
  visibleCalendars,
} from '../logic/google';

test('the redirect is the reversed iOS client id', () => {
  expect(googleRedirectUri('123-abc.apps.googleusercontent.com')).toBe(
    'com.googleusercontent.apps.123-abc:/oauthredirect',
  );
});

test('tokens refresh a minute before they expire', () => {
  const tokens = { accessToken: 'a', refreshToken: 'r', expiresAt: 100_000 };
  expect(needsRefresh(tokens, 30_000)).toBe(false);
  expect(needsRefresh(tokens, 45_000)).toBe(true);
});

test('visibleCalendars keeps the ones shown in Google Calendar', () => {
  const items = [
    { id: 'a', selected: true },
    { id: 'b', selected: false },
    { id: 'c', hidden: true },
    { id: 'd' },
  ];
  expect(visibleCalendars({ items }).map((c) => c.id)).toEqual(['a', 'd']);
});

test('parseGoogleEvents maps timed and all-day events and drops cancelled ones', () => {
  const events = parseGoogleEvents(
    {
      items: [
        {
          id: '1',
          summary: 'Standup',
          start: { dateTime: '2026-12-14T09:00:00-05:00' },
          end: { dateTime: '2026-12-14T09:15:00-05:00' },
        },
        { id: '2', start: { date: '2026-12-15' }, end: { date: '2026-12-16' } },
        {
          id: '3',
          status: 'cancelled',
          start: { date: '2026-12-15' },
          end: { date: '2026-12-16' },
        },
      ],
    },
    { id: 'work', summary: 'Work', backgroundColor: 'teal' },
  );
  expect(events).toHaveLength(2);
  expect(events[0]).toMatchObject({ id: 'g:work:1', title: 'Standup', allDay: false });
  expect(events[1]).toMatchObject({ title: 'Busy', allDay: true, calendarName: 'Work' });
  expect(events[1]!.start.getHours()).toBe(0);
});
