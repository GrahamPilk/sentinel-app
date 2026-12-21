export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  location: string | null;
  color: string | null;
  calendarName: string;
};

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Events not over yet, soonest first; all-day events lead their day. */
export function upcoming(events: CalendarEvent[], now: Date = new Date()): CalendarEvent[] {
  return events
    .filter((e) => e.end.getTime() > now.getTime())
    .sort((a, b) => {
      if (isSameDay(a.start, b.start) && a.allDay !== b.allDay) return a.allDay ? -1 : 1;
      return a.start.getTime() - b.start.getTime();
    });
}

/** "Today", "Tomorrow", then "Tue 16 Dec". */
export function dayLabel(date: Date, now: Date = new Date()): string {
  if (isSameDay(date, now)) return 'Today';
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(date, tomorrow)) return 'Tomorrow';
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function groupByDay(events: CalendarEvent[], now: Date = new Date()) {
  const groups: { label: string; events: CalendarEvent[] }[] = [];
  for (const event of events) {
    // An event that started before today sits under today.
    const day = event.start.getTime() < now.getTime() ? now : event.start;
    const label = dayLabel(day, now);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.events.push(event);
    else groups.push({ label, events: [event] });
  }
  return groups;
}

export function timeRange(event: CalendarEvent): string {
  if (event.allDay) return 'All day';
  const fmt = (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${fmt(event.start)} – ${fmt(event.end)}`;
}

/** "in 25m", "in 2h", or "now" for the widget's next-event line. */
export function startsIn(event: CalendarEvent, now: Date = new Date()): string {
  const minutes = Math.round((event.start.getTime() - now.getTime()) / 60_000);
  if (minutes <= 0) return 'now';
  if (minutes < 60) return `in ${minutes}m`;
  if (minutes < 24 * 60) return `in ${Math.round(minutes / 60)}h`;
  return dayLabel(event.start, now);
}
