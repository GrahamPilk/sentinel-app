import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { colors, fontFamilies, Icon, type IconName } from '@/design-system';
import { useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';
import { isTabVisible, useTabsStore } from '@/features/tabs';

function tabIcon(name: IconName) {
  return function TabIcon({ color }: { color: ColorValue }) {
    return <Icon name={name} size={22} color={color} />;
  };
}

export default function TabLayout() {
  const enabled = useTabsStore((s) => s.enabled);
  const lift = useLift();
  const peppers = usePeppers();
  const connected = { lift: lift.connected, peppers: peppers.connected };
  // Expo Router hides a tab whose href is null; the route still exists for deep links.
  const hrefFor = (id: 'code' | 'lift' | 'peppers') =>
    isTabVisible(id, enabled, connected) ? undefined : null;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.nyx,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.panel, borderTopColor: colors.line },
        tabBarLabelStyle: { fontFamily: fontFamilies.monoMedium, fontSize: 10, letterSpacing: 0.4 },
      }}
      screenListeners={{ tabPress: () => void Haptics.selectionAsync() }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('sun.max') }} />
      <Tabs.Screen
        name="code"
        options={{ title: 'Code', href: hrefFor('code'), tabBarIcon: tabIcon('desktopcomputer') }}
      />
      <Tabs.Screen
        name="lift"
        options={{ title: 'Lift', href: hrefFor('lift'), tabBarIcon: tabIcon('dumbbell') }}
      />
      <Tabs.Screen
        name="peppers"
        options={{ title: 'Peppers', href: hrefFor('peppers'), tabBarIcon: tabIcon('pills') }}
      />
      <Tabs.Screen
        name="you"
        options={{ title: 'You', tabBarIcon: tabIcon('person.crop.circle') }}
      />
    </Tabs>
  );
}
