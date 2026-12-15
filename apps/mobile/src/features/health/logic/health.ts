import type { HealthSource } from '@/features/preferences';

export type { HealthSource };

/** One local calendar day of health numbers. null = no data for that day. */
export type HealthDay = {
  date: string;
  steps: number | null;
  sleepMinutes: number | null;
  restingHr: number | null;
  hrv: number | null;
};

export type ByDay = Record<string, number>;

export type Interval = { start: Date; end: Date };

/** Local YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The last n local days, oldest first, ending today. */
export function lastDayKeys(n: number, now = new Date()): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    keys.push(dayKey(d));
  }
  return keys;
}

/** Midnight at the start of the oldest of the last n days. */
export function windowStart(n: number, now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1));
}

/**
 * Minutes asleep per night, credited to the day you woke up. Overlapping samples (a watch and a
 * phone both logging the same night) are merged first so nothing counts twice.
 */
export function asleepMinutesByWakeDay(intervals: readonly Interval[]): ByDay {
  const sorted = [...intervals]
    .filter((i) => i.end.getTime() > i.start.getTime())
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const merged: Interval[] = [];
  for (const i of sorted) {
    const last = merged[merged.length - 1];
    if (last && i.start.getTime() <= last.end.getTime()) {
      if (i.end.getTime() > last.end.getTime()) last.end = i.end;
    } else {
      merged.push({ start: i.start, end: i.end });
    }
  }
  const out: ByDay = {};
  for (const i of merged) {
    const key = dayKey(i.end);
    out[key] = (out[key] ?? 0) + Math.round((i.end.getTime() - i.start.getTime()) / 60_000);
  }
  return out;
}

export function buildDays(
  keys: readonly string[],
  parts: { steps?: ByDay; sleep?: ByDay; restingHr?: ByDay; hrv?: ByDay },
): HealthDay[] {
  const pick = (m: ByDay | undefined, k: string): number | null => m?.[k] ?? null;
  return keys.map((date) => ({
    date,
    steps: pick(parts.steps, date),
    sleepMinutes: pick(parts.sleep, date),
    restingHr: pick(parts.restingHr, date),
    hrv: pick(parts.hrv, date),
  }));
}

// Google Health API (health.googleapis.com/v4) shapes, only the fields we read.
type GoogleDate = { year?: number; month?: number; day?: number } | string;
type GoogleInterval = {
  startTime?: string;
  endTime?: string;
  civilStartTime?: { date?: GoogleDate };
  civilEndTime?: { date?: GoogleDate };
};
export type GooglePoint = {
  steps?: { interval?: GoogleInterval; count?: string | number };
  sleep?: { interval?: GoogleInterval; summary?: { minutesAsleep?: string | number } };
  dailyRestingHeartRate?: { date?: GoogleDate; beatsPerMinute?: string | number };
  dailyHeartRateVariability?: {
    date?: GoogleDate;
    averageHeartRateVariabilityMilliseconds?: string | number;
  };
};

/** A Google date (object or string) to YYYY-MM-DD; null if it can't be read. */
export function googleDateKey(date: GoogleDate | undefined): string | null {
  if (!date) return null;
  if (typeof date === 'string') return /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : null;
  if (!date.year || !date.month || !date.day) return null;
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

function intervalDay(i: GoogleInterval | undefined, end: boolean): string | null {
  if (!i) return null;
  const civil = googleDateKey(end ? i.civilEndTime?.date : i.civilStartTime?.date);
  if (civil) return civil;
  const t = end ? i.endTime : i.startTime;
  if (!t) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : dayKey(d);
}

function num(v: string | number | undefined): number | null {
  if (v === undefined) return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

function add(out: ByDay, key: string | null, value: number | null) {
  if (key && value !== null) out[key] = (out[key] ?? 0) + value;
}

/** Step intervals summed by the local day they started on. */
export function parseGoogleSteps(points: readonly GooglePoint[]): ByDay {
  const out: ByDay = {};
  for (const p of points) add(out, intervalDay(p.steps?.interval, false), num(p.steps?.count));
  return out;
}

/** Sleep sessions summed by the local day they ended on (the day you woke up). */
export function parseGoogleSleep(points: readonly GooglePoint[]): ByDay {
  const out: ByDay = {};
  for (const p of points)
    add(out, intervalDay(p.sleep?.interval, true), num(p.sleep?.summary?.minutesAsleep));
  return out;
}

export function parseGoogleRestingHr(points: readonly GooglePoint[]): ByDay {
  const out: ByDay = {};
  for (const p of points) {
    const v = p.dailyRestingHeartRate;
    const key = googleDateKey(v?.date);
    const value = num(v?.beatsPerMinute);
    if (key && value !== null) out[key] = value;
  }
  return out;
}

export function parseGoogleHrv(points: readonly GooglePoint[]): ByDay {
  const out: ByDay = {};
  for (const p of points) {
    const v = p.dailyHeartRateVariability;
    const key = googleDateKey(v?.date);
    const value = num(v?.averageHeartRateVariabilityMilliseconds);
    if (key && value !== null) out[key] = value;
  }
  return out;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function average(values: readonly (number | null)[]): number | null {
  const real = values.filter((v): v is number => v !== null);
  return real.length ? real.reduce((a, b) => a + b, 0) / real.length : null;
}

export type Readiness = {
  /** 0-100, or null with no sleep, HRV or resting heart rate today. */
  score: number | null;
  label: string;
  /** What moved the score, in plain words. */
  reasons: string[];
};

export function formatSleep(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

/**
 * How ready you are to train today: last night's sleep against 8 hours, and today's HRV and
 * resting heart rate against your own average of the days before. Each part counts equally and
 * a missing part is left out, not scored as zero.
 */
export function readiness(days: readonly HealthDay[]): Readiness {
  const today = days[days.length - 1];
  const before = days.slice(0, -1);
  if (!today) return { score: null, label: 'No data', reasons: [] };
  const parts: number[] = [];
  const reasons: string[] = [];

  if (today.sleepMinutes !== null) {
    parts.push(clamp(today.sleepMinutes / 480));
    reasons.push(`Slept ${formatSleep(today.sleepMinutes)}`);
  }
  const hrvBase = average(before.map((d) => d.hrv));
  if (today.hrv !== null && hrvBase) {
    const ratio = today.hrv / hrvBase;
    parts.push(clamp(0.6 + (ratio - 1) * 2));
    reasons.push(`HRV ${ratio >= 1 ? 'above' : 'below'} your usual`);
  }
  const hrBase = average(before.map((d) => d.restingHr));
  if (today.restingHr !== null && hrBase) {
    const diff = hrBase - today.restingHr;
    parts.push(clamp(0.6 + diff / 10));
    reasons.push(`Resting HR ${diff >= 0 ? 'at or below' : 'above'} your usual`);
  }
  if (!parts.length) return { score: null, label: 'No data', reasons };
  const score = Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100);
  const label = score >= 75 ? 'Ready to push' : score >= 50 ? 'Train normally' : 'Take it easy';
  return { score, label, reasons };
}

export type HealthSummary = {
  today: HealthDay;
  /** Average steps over the days before today that have steps. */
  stepsAvg: number | null;
  readiness: Readiness;
};

export function summarize(days: readonly HealthDay[]): HealthSummary | null {
  const today = days[days.length - 1];
  if (!today) return null;
  const avg = average(days.slice(0, -1).map((d) => d.steps));
  return {
    today,
    stepsAvg: avg === null ? null : Math.round(avg),
    readiness: readiness(days),
  };
}
