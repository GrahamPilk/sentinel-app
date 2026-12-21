import { recoveryByMuscle, recoveryState, recoverySummary } from '../logic/recovery';

const now = new Date('2026-12-13T18:00:00Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();
const set = (h: number, primary: string[], secondary: string[] = [], setType = 'normal') => ({
  completedAt: hoursAgo(h),
  setType,
  primary,
  secondary,
});

test('fresh with no sets', () => {
  const r = recoveryByMuscle([], now);
  expect(r.chest).toBe(1);
  expect(recoverySummary(r).worked).toHaveLength(0);
});

test('working sets tire primary muscles fully and secondary ones by half', () => {
  const sets = Array.from({ length: 5 }, () => set(0, ['chest'], ['triceps']));
  const r = recoveryByMuscle(sets, now);
  expect(r.chest).toBeCloseTo(0.5);
  expect(r.triceps).toBeCloseTo(0.75);
  expect(r.quadriceps).toBe(1);
});

test('fatigue fades over the muscle’s recovery time; warm-ups do not count', () => {
  const r = recoveryByMuscle(
    [
      ...Array.from({ length: 10 }, () => set(36, ['quadriceps'])),
      set(0, ['biceps'], [], 'warmup'),
    ],
    now,
  );
  expect(r.quadriceps).toBeCloseTo(0.5); // halfway through 72h
  expect(r.biceps).toBe(1);
  expect(recoveryByMuscle([set(80, ['quadriceps'])], now).quadriceps).toBe(1);
});

test('recoveryState bands and summary order', () => {
  expect(recoveryState(0.9)).toBe('fresh');
  expect(recoveryState(0.5)).toBe('recovering');
  expect(recoveryState(0.2)).toBe('sore');
  const r = recoveryByMuscle(
    [...Array.from({ length: 8 }, () => set(1, ['lats'])), set(1, ['biceps'])],
    now,
  );
  const s = recoverySummary(r);
  expect(s.worked[0]!.muscle).toBe('lats');
  expect(s.ready).toContain('Chest');
});
