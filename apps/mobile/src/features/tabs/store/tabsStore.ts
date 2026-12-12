import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_ENABLED, type EnabledTabs, type ProductTab } from '../logic/products';

type TabsState = {
  enabled: EnabledTabs;
  setEnabled: (id: ProductTab, on: boolean) => void;
};

/** Which product tabs this phone shows. Kept on the device: it's a view choice, not data. */
export const useTabsStore = create<TabsState>()(
  persist(
    (set) => ({
      enabled: DEFAULT_ENABLED,
      setEnabled: (id, on) => set((state) => ({ enabled: { ...state.enabled, [id]: on } })),
    }),
    {
      name: 'sentinel.tabs',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (stored, current) => ({
        ...current,
        enabled: { ...DEFAULT_ENABLED, ...(stored as Partial<TabsState>)?.enabled },
      }),
    },
  ),
);
