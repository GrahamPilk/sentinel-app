import * as Notifications from 'expo-notifications';

import type { BriefSettings } from '../logic/brief';

const BRIEF_ID = 'sentinel.morning-brief';

/** The only screen a notification may open. Anything else in a notification's data is ignored. */
export const BRIEF_PATH = '/brief';

/** Takes the brief off the phone's schedule (sign-out, or turned off). */
export async function cancelBrief(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(BRIEF_ID).catch(() => undefined);
}

/**
 * Puts the daily brief notification on the phone's own schedule (a local notification: nothing is
 * sent to a server), or takes it off. Returns false if notifications aren't allowed.
 */
export async function scheduleBrief(settings: BriefSettings): Promise<boolean> {
  await cancelBrief();
  if (!settings.enabled) return true;
  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: BRIEF_ID,
    content: {
      title: 'Morning brief',
      body: 'Nyx has your day ready. Tap to hear it.',
      data: { path: BRIEF_PATH },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.hour,
      minute: settings.minute,
    },
  });
  return true;
}
