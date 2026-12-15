/** Adds whole days in local time. */
function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * A GitHub-style grid: `weeks` columns, Sunday to Saturday, the last column holding today.
 * Days after today are null.
 */
export function heatmapWeeks(weeks: number, today: Date = new Date()): (Date | null)[][] {
  const end = new Date(today);
  end.setHours(12, 0, 0, 0);
  const firstSunday = addDays(end, -end.getDay() - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(firstSunday, w * 7 + d);
      return date.getTime() > end.getTime() ? null : date;
    }),
  );
}
