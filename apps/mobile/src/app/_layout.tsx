import { ThemeProvider as NavigationThemeProvider, DarkTheme, router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CheckButton, colors, useSentinelFonts } from '@/design-system';
import { SessionProvider, useSession } from '@/lib/auth';
import { QueryProvider } from '@/lib/query';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.nyx,
    background: colors.bg,
    card: colors.panel,
    text: colors.fg,
    border: colors.line,
    notification: colors.nyx,
  },
};

export default function RootLayout() {
  const fontsReady = useSentinelFonts();
  // The native splash stays up until the first frame, so waiting here avoids a font flash.
  if (!fontsReady) return null;
  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryProvider>
        <SessionProvider>
          <Navigation />
        </SessionProvider>
      </QueryProvider>
    </GestureHandlerRootView>
  );
}

function DoneButton() {
  return <CheckButton label="Done" onPress={() => router.back()} />;
}

/** Pop-out views: an iOS sheet you swipe down, with a checkmark top right. */
const sheet = {
  presentation: 'modal',
  headerShown: true,
  title: '',
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.fg,
  headerRight: () => <DoneButton />,
  contentStyle: { backgroundColor: colors.bg },
} as const;

function Navigation() {
  const { userId, isLoading } = useSession();
  // Hold the first frame until the stored session is read, so sign-in never flashes past.
  if (isLoading) return null;
  const signedIn = userId !== null;

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="nyx/index"
            options={{ presentation: 'fullScreenModal', animation: 'fade_from_bottom' }}
          />
          <Stack.Screen name="w/[kind]" options={sheet} />
          <Stack.Screen name="add-widget" options={sheet} />
          <Stack.Screen name="add-tab" options={sheet} />
          <Stack.Screen name="habit/[id]" options={sheet} />
          <Stack.Screen name="recap" options={sheet} />
          <Stack.Screen name="brief" options={sheet} />
          <Stack.Screen name="siri" options={sheet} />
          <Stack.Screen name="approvals" options={sheet} />
          <Stack.Screen
            name="nyx/[id]"
            options={{
              headerShown: true,
              title: '',
              headerBackTitle: 'Code',
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.fg,
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      <StatusBar style="light" />
    </NavigationThemeProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.bg } });
