import { Redirect, useLocalSearchParams } from 'expo-router';

import { CalendarScreen } from '@/features/calendar';
import { CodeScreen } from '@/features/code';
import { DayScreen } from '@/features/day';
import { HabitsScreen } from '@/features/habits';
import { HealthScreen } from '@/features/health';
import { isWidgetKind, type WidgetKind } from '../logic/widgets';
import { LiftScreen } from '@/features/lift';
import { MoneyScreen } from '@/features/money';
import { PeppersScreen } from '@/features/peppers';
import { TasksScreen } from '@/features/tasks';
import { WeatherScreen } from '@/features/weather';

const SCREENS: Record<Exclude<WidgetKind, 'nyx'>, () => React.ReactNode> = {
  day: DayScreen,
  tasks: TasksScreen,
  habits: HabitsScreen,
  calendar: CalendarScreen,
  weather: WeatherScreen,
  code: CodeScreen,
  lift: LiftScreen,
  peppers: PeppersScreen,
  money: MoneyScreen,
  health: HealthScreen,
};

/** A Today widget popped out to full screen. */
export function WidgetPopoutScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  if (!kind || !isWidgetKind(kind)) return <Redirect href="/" />;
  if (kind === 'nyx') return <Redirect href="/nyx" />;
  const Body = SCREENS[kind];
  return <Body />;
}
