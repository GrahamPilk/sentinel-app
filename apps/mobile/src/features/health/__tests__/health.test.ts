import {
  asleepMinutesByWakeDay,
  buildDays,
  googleDateKey,
  lastDayKeys,
  parseGoogleHrv,
  parseGoogleRestingHr,
  parseGoogleSleep,
  parseGoogleSteps,
  readiness,
  summarize,
  type HealthDay,
} from '../logic/health';

const day = (date: string, p: Partial<HealthDay> = {}): HealthDay => ({
  date,
  steps: null,
  sleepMinutes: null,
  restingHr: null,
  hrv: null,
  ...p,
});

test('last days run oldest first and end today', () => {
  expect(lastDayKeys(3, new Date(2026, 0, 2, 9))).toEqual([
    '2025-12-31',
    '2026-01-01',
    '2026-01-02',
  ]);
});

test('overlapping sleep from two devices counts once, on the day you woke', () => {
  const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m);
  const byDay = asleepMinutesByWakeDay([
    { start: at(14, 23), end: at(15, 3) },
    { start: at(15, 2), end: at(15, 6, 30) },
    { start: at(15, 14), end: at(15, 14, 20) },
  ]);
  expect(byDay['2026-12-15']).toBe(450 + 20);
});

test('Google points parse into days', () => {
  const steps = parseGoogleSteps([
    {
      steps: {
        interval: { civilStartTime: { date: { year: 2026, month: 12, day: 15 } } },
        count: '1200',
      },
    },
    {
      steps: {
        interval: { civilStartTime: { date: { year: 2026, month: 12, day: 15 } } },
        count: '300',
      },
    },
  ]);
  expect(steps['2026-12-15']).toBe(1500);
  const sleep = parseGoogleSleep([
    {
      sleep: {
        interval: { civilEndTime: { date: '2026-12-15' } },
        summary: { minutesAsleep: '432' },
      },
    },
  ]);
  expect(sleep['2026-12-15']).toBe(432);
  expect(
    parseGoogleRestingHr([
      { dailyRestingHeartRate: { date: { year: 2026, month: 12, day: 15 }, beatsPerMinute: '54' } },
    ]),
  ).toEqual({ '2026-12-15': 54 });
  expect(
    parseGoogleHrv([
      {
        dailyHeartRateVariability: {
          date: '2026-12-15',
          averageHeartRateVariabilityMilliseconds: 61.5,
        },
      },
    ]),
  ).toEqual({ '2026-12-15': 61.5 });
  expect(googleDateKey({ year: 2026 })).toBeNull();
});

test('buildDays leaves missing days as null', () => {
  const [a, b] = buildDays(['2026-12-14', '2026-12-15'], { steps: { '2026-12-15': 10 } });
  expect(a?.steps).toBeNull();
  expect(b?.steps).toBe(10);
});

test('readiness: good sleep and HRV above baseline is ready to push', () => {
  const week = [
    day('a', { hrv: 50, restingHr: 58 }),
    day('b', { hrv: 50, restingHr: 58 }),
    day('c', { hrv: 70, restingHr: 52, sleepMinutes: 480 }),
  ];
  const r = readiness(week);
  expect(r.score).toBeGreaterThanOrEqual(75);
  expect(r.label).toBe('Ready to push');
});

test('readiness: short sleep alone scores low; no data scores null', () => {
  expect(readiness([day('a', { sleepMinutes: 180 })]).label).toBe('Take it easy');
  expect(readiness([day('a')]).score).toBeNull();
});

test('summary averages steps over the days before today', () => {
  const s = summarize([
    day('a', { steps: 4000 }),
    day('b', { steps: 6000 }),
    day('c', { steps: 100 }),
  ]);
  expect(s?.stepsAvg).toBe(5000);
});
