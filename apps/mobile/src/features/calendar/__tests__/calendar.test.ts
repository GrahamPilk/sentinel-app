import { dayLabel, groupByDay, startsIn, upcoming, type CalendarEvent } from '../logic/calendar';

const now = new Date(2026, 11, 13, 15, 0);
const event = (id: string, start: Date, end: Date, allDay = false): CalendarEvent => ({
  id,
  title: id,
  start,
  end,
  allDay,
  location: null,
  color: null,
  calendarName: 'Work',
});
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m);

test('upcoming drops finished events and puts all-day first on its day', () => {
  const list = upcoming(
    [
      event('over', at(13, 9), at(13, 10)),
      event('later', at(13, 17), at(13, 18)),
      event('allday', at(13, 0), at(14, 0), true),
      event('tomorrow', at(14, 9), at(14, 10)),
    ],
    now,
  );
  expect(list.map((e) => e.id)).toEqual(['allday', 'later', 'tomorrow']);
});

test('dayLabel and groupByDay', () => {
  expect(dayLabel(at(13, 20), now)).toBe('Today');
  expect(dayLabel(at(14, 8), now)).toBe('Tomorrow');
  const groups = groupByDay(
    [event('a', at(13, 16), at(13, 17)), event('b', at(14, 9), at(14, 10))],
    now,
  );
  expect(groups.map((g) => [g.label, g.events.length])).toEqual([
    ['Today', 1],
    ['Tomorrow', 1],
  ]);
});

test('startsIn', () => {
  expect(startsIn(event('x', at(13, 15, 25), at(13, 16)), now)).toBe('in 25m');
  expect(startsIn(event('x', at(13, 18), at(13, 19)), now)).toBe('in 3h');
  expect(startsIn(event('x', at(13, 14), at(13, 16)), now)).toBe('now');
});
