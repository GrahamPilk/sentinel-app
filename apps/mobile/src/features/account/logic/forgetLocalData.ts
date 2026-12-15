import { disconnectGoogle } from '@/features/calendar';
import { googleHealth } from '@/features/health';
import { useHabitsStore } from '@/features/habits';
import { useHomeStore } from '@/features/home';
import { useMoneyStore } from '@/features/money';
import { useNyxStore } from '@/features/nyx';
import { usePreferences } from '@/features/preferences';
import { useDockStore } from '@/features/tabs';
import { useTasksStore } from '@/features/tasks';

/**
 * Wipes everything this phone keeps for the signed-in person: the Google Calendar link (revoked
 * at Google and removed from the keychain), Nyx's chat, tasks, habits, goals, the Today layout,
 * the dock and preferences. Runs on sign-out and account deletion, so whoever signs in next on
 * this phone starts clean and can't see or use the last person's data.
 */
export async function forgetLocalData(): Promise<void> {
  const reset = <T>(store: { setState: (s: T, replace: true) => void; getInitialState: () => T }) =>
    store.setState(store.getInitialState(), true);
  reset(useNyxStore);
  reset(useTasksStore);
  reset(useHabitsStore);
  reset(useMoneyStore);
  reset(useHomeStore);
  reset(useDockStore);
  reset(usePreferences);
  try {
    await disconnectGoogle();
  } catch {
    // The keychain entry is removed before the revoke call; a failed revoke still leaves the phone clean.
  }
  try {
    await googleHealth.disconnect();
  } catch {
    // Same as above.
  }
}
