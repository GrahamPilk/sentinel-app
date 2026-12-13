/** Talos's muscle groups (lift.muscle_group), minus the ones that aren't a place on the body. */
export const MUSCLES = [
  'abdominals',
  'abductors',
  'adductors',
  'biceps',
  'calves',
  'chest',
  'forearms',
  'glutes',
  'hamstrings',
  'lats',
  'lower_back',
  'middle_back',
  'neck',
  'quadriceps',
  'shoulders',
  'traps',
  'triceps',
] as const;

export type Muscle = (typeof MUSCLES)[number];

export type WorkedSet = {
  completedAt: string;
  setType: string;
  primary: readonly string[];
  secondary: readonly string[];
};

/** Big muscles take about three days to come back, small ones about two. */
const RECOVERY_HOURS: Record<Muscle, number> = {
  abdominals: 48,
  abductors: 48,
  adductors: 48,
  biceps: 48,
  calves: 48,
  chest: 72,
  forearms: 36,
  glutes: 72,
  hamstrings: 72,
  lats: 72,
  lower_back: 72,
  middle_back: 72,
  neck: 36,
  quadriceps: 72,
  shoulders: 60,
  traps: 48,
  triceps: 48,
};

/** About this many hard sets right now leaves a muscle fully spent. */
const SETS_TO_SPENT = 10;

export const MUSCLE_LABEL: Record<Muscle, string> = {
  abdominals: 'Abs',
  abductors: 'Abductors',
  adductors: 'Adductors',
  biceps: 'Biceps',
  calves: 'Calves',
  chest: 'Chest',
  forearms: 'Forearms',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  lats: 'Lats',
  lower_back: 'Lower back',
  middle_back: 'Mid back',
  neck: 'Neck',
  quadriceps: 'Quads',
  shoulders: 'Shoulders',
  traps: 'Traps',
  triceps: 'Triceps',
};

const isMuscle = (value: string): value is Muscle => (MUSCLES as readonly string[]).includes(value);

/**
 * How recovered each muscle is, 0 (just hammered) to 1 (fresh). Each completed working set adds
 * fatigue to its primary muscles (full) and secondary ones (half), fading linearly over that
 * muscle's recovery time. Full-body sets count a little everywhere. Warm-ups don't count.
 */
export function recoveryByMuscle(
  sets: readonly WorkedSet[],
  now: Date = new Date(),
): Record<Muscle, number> {
  const fatigue = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<Muscle, number>;
  const add = (muscle: Muscle, weight: number, hoursAgo: number) => {
    const left = 1 - hoursAgo / RECOVERY_HOURS[muscle];
    if (left > 0) fatigue[muscle] += weight * left;
  };
  for (const set of sets) {
    if (set.setType === 'warmup') continue;
    const hoursAgo = (now.getTime() - new Date(set.completedAt).getTime()) / 3_600_000;
    if (hoursAgo < 0 || !Number.isFinite(hoursAgo)) continue;
    for (const m of set.primary) {
      if (isMuscle(m)) add(m, 1, hoursAgo);
      else if (m === 'full_body') MUSCLES.forEach((all) => add(all, 0.3, hoursAgo));
    }
    for (const m of set.secondary) if (isMuscle(m)) add(m, 0.5, hoursAgo);
  }
  return Object.fromEntries(
    MUSCLES.map((m) => [m, Math.max(0, 1 - fatigue[m] / SETS_TO_SPENT)]),
  ) as Record<Muscle, number>;
}

export type RecoveryState = 'fresh' | 'recovering' | 'sore';

export function recoveryState(value: number): RecoveryState {
  if (value >= 0.8) return 'fresh';
  if (value >= 0.45) return 'recovering';
  return 'sore';
}

/** Muscles grouped for the list under the map, most worked first. */
export function recoverySummary(recovery: Record<Muscle, number>) {
  const sorted = MUSCLES.map((m) => ({ muscle: m, label: MUSCLE_LABEL[m], value: recovery[m] }))
    .filter((r) => r.muscle !== 'neck')
    .sort((a, b) => a.value - b.value);
  return {
    worked: sorted.filter((r) => r.value < 0.8),
    ready: sorted.filter((r) => r.value >= 0.8).map((r) => r.label),
  };
}
