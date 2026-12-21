/**
 * Nyx's one-liner on Today, built only from what the enabled products share. Her signature move
 * is joining dots across products (nyx-persona), so cross-product lines win over single ones.
 * She's read-only here: she points things out and changes nothing.
 */
export type NyxSignals = {
  now: Date;
  pcsOnline: number;
  /** Null when Lift is off or not connected. */
  daysSinceWorkout: number | null;
  workoutsThisWeek: number | null;
  peppersToday: number | null;
  /** Null when there are no habits. */
  habitsLeft?: number | null;
  tasksOpen?: number | null;
  /** Minutes until the next event, when one starts within two hours. */
  nextEventIn?: number | null;
  nextEventTitle?: string | null;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function nyxLine(s: NyxSignals): string {
  const hour = s.now.getHours();
  const lateNight = hour >= 0 && hour < 4;
  const skipping = s.daysSinceWorkout !== null && s.daysSinceWorkout >= 4;

  if (lateNight && s.pcsOnline > 0 && skipping) {
    return `Still coding at ${hour === 0 ? 'midnight' : `${hour}am`}, and no lift in ${plural(s.daysSinceWorkout ?? 0, 'day')}. I see you.`;
  }
  if (lateNight && s.pcsOnline > 0) {
    return "Your PC's still awake. You should probably not be.";
  }
  if ((s.nextEventIn ?? Infinity) <= 30 && s.nextEventTitle) {
    return (s.nextEventIn ?? 0) <= 1
      ? `${s.nextEventTitle} is starting. Go.`
      : `${s.nextEventTitle} in ${s.nextEventIn} minutes. Wrap it up.`;
  }
  if (s.daysSinceWorkout !== null && s.daysSinceWorkout >= 7) {
    return `No lift in ${plural(s.daysSinceWorkout, 'day')}. Talos is starting to take it personally.`;
  }
  if (s.workoutsThisWeek !== null && s.workoutsThisWeek >= 3) {
    return `${plural(s.workoutsThisWeek, 'session')} this week. Okay, show-off.`;
  }
  if (s.peppersToday !== null && s.peppersToday > 0) {
    return `${plural(s.peppersToday, 'entry')} in Peppers today. Logged and noticed.`.replace(
      'entrys',
      'entries',
    );
  }
  if (hour >= 20 && (s.habitsLeft ?? 0) > 0) {
    return `${plural(s.habitsLeft ?? 0, 'habit')} left today. Clock's ticking.`;
  }
  if ((s.tasksOpen ?? 0) >= 5) {
    return `${s.tasksOpen} tasks open. Pick one. I'll judge the rest later.`;
  }
  if (s.pcsOnline > 0) {
    return `${plural(s.pcsOnline, 'PC')} online. I'm keeping an eye on ${s.pcsOnline === 1 ? 'it' : 'them'}.`;
  }
  return "Quiet so far. I'm watching.";
}

export function daysSince(iso: string | null | undefined, now: Date): number | null {
  if (!iso) return null;
  const ms = now.getTime() - new Date(iso).getTime();
  return Number.isNaN(ms) ? null : Math.max(0, Math.floor(ms / (24 * 60 * 60_000)));
}

/** "Good morning" and friends, by local hour. */
export function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 5) return 'Up late';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** What Nyx says when you start rearranging Today. */
export const EDIT_LINES = [
  'Redecorating? I’ll allow it.',
  'Drag things around. I’ll pretend not to have opinions.',
  'Bold layout choice. Let’s see it.',
  'Move it, resize it, delete it. Your house.',
];

export function editLine(seed: number): string {
  return EDIT_LINES[Math.abs(Math.floor(seed)) % EDIT_LINES.length]!;
}
