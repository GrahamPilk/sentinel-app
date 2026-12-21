import { DayWidget } from '@/features/day';
import { HealthWidget } from '@/features/health';

import type { WidgetKind } from '../logic/widgets';
import { CalendarWidget } from './CalendarWidget';
import { HabitsWidget } from './HabitsWidget';
import { MoneyWidget } from './MoneyWidget';
import { NyxWidget } from './NyxWidget';
import { CodeWidget, LiftWidget, PeppersWidget } from './ProductWidgets';
import { TasksWidget } from './TasksWidget';
import type { WidgetProps } from './types';
import { WeatherWidget } from './WeatherWidget';

const BODIES: Record<WidgetKind, (props: WidgetProps) => React.ReactNode> = {
  nyx: NyxWidget,
  day: DayWidget,
  tasks: TasksWidget,
  habits: HabitsWidget,
  weather: WeatherWidget,
  calendar: CalendarWidget,
  code: CodeWidget,
  lift: LiftWidget,
  peppers: PeppersWidget,
  money: MoneyWidget,
  health: HealthWidget,
};

export function WidgetBody({ kind, ...props }: WidgetProps & { kind: WidgetKind }) {
  const Body = BODIES[kind];
  return <Body {...props} />;
}
