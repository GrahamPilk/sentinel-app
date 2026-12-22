import { cancelBrief } from '@/features/brief';
import { disconnectGoogle } from '@/features/calendar';
import { googleHealth } from '@/features/health';
import { useHabitsStore } from '@/features/habits';
import { useHomeStore } from '@/features/home';
import { useMoneyStore } from '@/features/money';
import { useNyxStore } from '@/features/nyx';
import { usePreferences } from '@/features/preferences';
import { useDockStore } from '@/features/tabs';
import { useTasksStore } from '@/features/tasks';
import { useUndoStore } from '@/features/undo';
import { forgetVoice } from '@/features/voice';

/**
 * Wipes everything this phone keeps for the signed-in person: the Google Calendar link (revoked
 * at Google and removed from the keychain), the ElevenLabs key and voice, Nyx's chat, tasks, habits, goals, the Today layout,
 * the dock, preferences, the morning brief's notification and any pending Undo (which would
 * otherwise put the last person's task back). Runs on sign-out and account deletion, so whoever signs in next on
 * this phone starts clean and can't see or use the last person's data.
 */
export async function forgetLocalData(): Promise<void> {
  const reset = <T>(store: { setState: (s: T, replace: true) => void; getInitialState: () => T }) =>
    store.setState(store.getInitialState(), true);
  useUndoStore.getState().dismiss();
  reset(useNyxStore);
  reset(useTasksStore);
  reset(useHabitsStore);
  reset(useMoneyStore);
  reset(useHomeStore);
  reset(useDockStore);
  reset(usePreferences);
  try {
    await forgetVoice();
  } catch {
    // The keychain didn't answer. The voice is off either way, and the rest still has to go.
  }
  try {
    await disconnectGoogle();
  } catch {
    // The keychain entry is removed before the revoke call; a failed revoke still leaves the phone clean.
  }
  await cancelBrief();
  try {
    await googleHealth.disconnect();
  } catch {
    // Same as above.
  }
}
