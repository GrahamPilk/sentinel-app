import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type TempUnit = 'F' | 'C';

/** Fahrenheit in the US and a few others, Celsius everywhere else. */
export function defaultTempUnit(locale: string): TempUnit {
  const region = locale.split(/[-_]/)[1]?.toUpperCase();
  return region && ['US', 'LR', 'MM', 'BS', 'KY', 'PW', 'FM', 'MH'].includes(region) ? 'F' : 'C';
}

type PreferencesState = {
  tempUnit: TempUnit;
  setTempUnit: (unit: TempUnit) => void;
};

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      tempUnit: defaultTempUnit(Intl.DateTimeFormat().resolvedOptions().locale),
      setTempUnit: (tempUnit) => set({ tempUnit }),
    }),
    { name: 'sentinel.preferences', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
