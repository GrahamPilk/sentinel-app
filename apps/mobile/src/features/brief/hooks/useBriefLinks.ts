import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { BRIEF_PATH } from '../api/briefSchedule';

// A brief that arrives while the app is open still shows as a banner.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Opens the brief when its notification is tapped, including from a cold start. */
export function useBriefLinks() {
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!last) return;
    // Only ever our own path: notification data is not trusted to pick a route.
    if (last.notification.request.content.data?.path === BRIEF_PATH) router.push(BRIEF_PATH);
  }, [last]);
}
