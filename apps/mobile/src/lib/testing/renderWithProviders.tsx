import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionContext } from '@/lib/auth';

export const TEST_USER_ID = '00000000-0000-4000-8000-000000000001';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

/** Renders with the app's providers, a fresh query client and a fake signed-in user. */
export function renderWithProviders(ui: ReactElement, userId: string | null = TEST_USER_ID) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={{ session: null, userId, isLoading: false }}>
        <GestureHandlerRootView>
          <SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>
        </GestureHandlerRootView>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}
