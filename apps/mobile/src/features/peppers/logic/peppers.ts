import { startOfDay } from '@/lib/time';

/** One synced Peppers entry. `domain` is the kind of entry, such as doses or side effects. */
export type PeppersEntry = { domain: string; id: string; occurredAt: string | null };

export type PeppersSummary = {
  today: number;
  week: number;
  /** Entry kinds this week, most logged first. */
  byDomain: { domain: string; label: string; count: number }[];
  lastAt: string | null;
};

/** "side_effects" → "Side effects". */
export function domainLabel(domain: string): string {
  const words = domain.replace(/[_-]+/g, ' ').trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : 'Other';
}

export function summarizePeppers(entries: PeppersEntry[], now: Date = new Date()): PeppersSummary {
  const start = startOfDay(now);
  const dayStart = start.getTime();
  // Six calendar days back (not 6 x 24h), so a daylight-saving week keeps its first day.
  const weekStart = new Date(start).setDate(start.getDate() - 6);
  const dated = entries.filter((e) => e.occurredAt !== null) as (PeppersEntry & {
    occurredAt: string;
  })[];
  const week = dated.filter((e) => new Date(e.occurredAt).getTime() >= weekStart);
  const counts = new Map<string, number>();
  for (const e of week) counts.set(e.domain, (counts.get(e.domain) ?? 0) + 1);
  const lastAt = dated.reduce<string | null>(
    (latest, e) => (latest === null || e.occurredAt > latest ? e.occurredAt : latest),
    null,
  );
  return {
    today: week.filter((e) => new Date(e.occurredAt).getTime() >= dayStart).length,
    week: week.length,
    byDomain: [...counts.entries()]
      .map(([domain, count]) => ({ domain, label: domainLabel(domain), count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    lastAt,
  };
}
