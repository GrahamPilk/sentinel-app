import type { QueryStatisticsResponse } from '@kingstinct/react-native-healthkit';

import {
  asleepMinutesByWakeDay,
  buildDays,
  dayKey,
  lastDayKeys,
  windowStart,
  type ByDay,
  type HealthDay,
} from '../logic/health';

type HealthKit = typeof import('@kingstinct/react-native-healthkit');

const READ = [
  'HKQuantityTypeIdentifierStepCount',
  'HKCategoryTypeIdentifierSleepAnalysis',
  'HKQuantityTypeIdentifierRestingHeartRate',
  'HKQuantityTypeIdentifierHeartRateVariabilitySDNN',
] as const;

// CategoryValueSleepAnalysis: asleep (unspecified) 1, core 3, deep 4, REM 5. In bed (0) and
// awake (2) don't count.
const ASLEEP = new Set([1, 3, 4, 5]);

let cached: HealthKit | null | undefined;

/** HealthKit is native: it's in dev and App Store builds, not in Expo Go. */
function healthKit(): HealthKit | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const hk = require('@kingstinct/react-native-healthkit') as HealthKit;
    cached = hk.isHealthDataAvailable() ? hk : null;
  } catch {
    cached = null;
  }
  return cached;
}

export function isAppleHealthAvailable(): boolean {
  return healthKit() !== null;
}

/**
 * Shows Apple's Health permission sheet (read only: steps, sleep, resting heart rate, HRV).
 * Apple never tells an app which types were refused; refused types just come back empty.
 */
export async function connectAppleHealth(): Promise<void> {
  const hk = healthKit();
  if (!hk) throw new Error('Apple Health needs the Sentinel app build, not Expo Go.');
  await hk.requestAuthorization({ toRead: READ });
}

function byDay(
  rows: readonly QueryStatisticsResponse[],
  pick: (r: QueryStatisticsResponse) => number | undefined,
): ByDay {
  const out: ByDay = {};
  for (const r of rows) {
    const value = pick(r);
    if (r.startDate && value !== undefined) out[dayKey(new Date(r.startDate))] = Math.round(value);
  }
  return out;
}

export async function fetchAppleHealthDays(days: number): Promise<HealthDay[]> {
  const hk = healthKit();
  if (!hk) throw new Error('Apple Health needs the Sentinel app build, not Expo Go.');
  const now = new Date();
  // One more day back so last night's sleep, which started yesterday, is included.
  const start = windowStart(days + 1, now);
  const filter = { date: { startDate: start, endDate: now } };
  const daily = { day: 1 };

  const [steps, resting, hrv, sleep] = await Promise.all([
    hk.queryStatisticsCollectionForQuantity(
      'HKQuantityTypeIdentifierStepCount',
      ['cumulativeSum'],
      start,
      daily,
      { filter, unit: 'count' },
    ),
    hk.queryStatisticsCollectionForQuantity(
      'HKQuantityTypeIdentifierRestingHeartRate',
      ['discreteAverage'],
      start,
      daily,
      { filter, unit: 'count/min' },
    ),
    hk.queryStatisticsCollectionForQuantity(
      'HKQuantityTypeIdentifierHeartRateVariabilitySDNN',
      ['discreteAverage'],
      start,
      daily,
      { filter, unit: 'ms' },
    ),
    hk.queryCategorySamples('HKCategoryTypeIdentifierSleepAnalysis', { limit: 0, filter }),
  ]);

  return buildDays(lastDayKeys(days, now), {
    steps: byDay(steps, (r) => r.sumQuantity?.quantity),
    restingHr: byDay(resting, (r) => r.averageQuantity?.quantity),
    hrv: byDay(hrv, (r) => r.averageQuantity?.quantity),
    sleep: asleepMinutesByWakeDay(
      sleep
        .filter((s) => ASLEEP.has(Number(s.value)))
        .map((s) => ({ start: new Date(s.startDate), end: new Date(s.endDate) })),
    ),
  });
}
