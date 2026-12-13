import { Tabs } from 'expo-router/js-tabs';

import { colors } from '@/design-system';
import { useHabitAutoSync } from '@/features/habits';
import { Dock, TABS } from '@/features/tabs';

/**
 * Every tab route exists; the Dock shows only the ones you picked, in your order. A first run
 * shows Today and Settings, and you add the rest from the dock's edit mode or Settings.
 */
export default function TabLayout() {
  useHabitAutoSync();
  return (
    <Tabs
      tabBar={(props) => <Dock {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.id} name={tab.route} options={{ title: tab.label }} />
      ))}
    </Tabs>
  );
}
