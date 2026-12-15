import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type TempUnit = 'F' | 'C';

/** The morning brief from Nyx (see features/brief). */
export type BriefPreferences = {
  enabled: boolean;
  hour: number;
  minute: number;
  prompt: string;
  readAloud: boolean;
};

export const DEFAULT_BRIEF_PREFERENCES: BriefPreferences = {
  enabled: false,
  hour: 7,
  minute: 30,
  prompt: '',
  readAloud: true,
};

/** Where Calendar reads from: Google directly, or the iPhone's own calendars. */
export type CalendarSource = 'google' | 'apple';

/** Where health numbers come from (see features/health). Off until picked. */
export type HealthSource = 'off' | 'apple' | 'google';

/** Fahrenheit in the US and a few others, Celsius everywhere else. */
export function defaultTempUnit(locale: string): TempUnit {
  const region = locale.split(/[-_]/)[1]?.toUpperCase();
  return region && ['US', 'LR', 'MM', 'BS', 'KY', 'PW', 'FM', 'MH'].includes(region) ? 'F' : 'C';
}

type PreferencesState = {
  tempUnit: TempUnit;
  setTempUnit: (unit: TempUnit) => void;
  calendarSource: CalendarSource;
  setCalendarSource: (source: CalendarSource) => void;
  /** Fun mode for money: goals on Today and a Goals tab. */
  moneyMode: boolean;
  setMoneyMode: (on: boolean) => void;
  /** Nyx on the Lock Screen and in the Dynamic Island while you talk to her. */
  liveActivity: boolean;
  setLiveActivity: (on: boolean) => void;
  healthSource: HealthSource;
  setHealthSource: (source: HealthSource) => void;
  brief: BriefPreferences;
  setBrief: (patch: Partial<BriefPreferences>) => void;
};

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      tempUnit: defaultTempUnit(Intl.DateTimeFormat().resolvedOptions().locale),
      setTempUnit: (tempUnit) => set({ tempUnit }),
      calendarSource: 'google',
      setCalendarSource: (calendarSource) => set({ calendarSource }),
      moneyMode: false,
      setMoneyMode: (moneyMode) => set({ moneyMode }),
      liveActivity: true,
      setLiveActivity: (liveActivity) => set({ liveActivity }),
      healthSource: 'off',
      setHealthSource: (healthSource) => set({ healthSource }),
      brief: DEFAULT_BRIEF_PREFERENCES,
      setBrief: (patch) => set((s) => ({ brief: { ...s.brief, ...patch } })),
    }),
    {
      name: 'sentinel.preferences',
      storage: createJSONStorage(() => AsyncStorage),
      // Older saves have no brief: fill in its defaults.
      merge: (stored, current) => {
        const saved = (stored ?? {}) as Partial<PreferencesState>;
        return { ...current, ...saved, brief: { ...DEFAULT_BRIEF_PREFERENCES, ...saved.brief } };
      },
    },
  ),
);
