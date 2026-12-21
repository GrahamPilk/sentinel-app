import type { IconName } from '@/design-system';

export type TabId =
  | 'today'
  | 'settings'
  | 'code'
  | 'lift'
  | 'peppers'
  | 'tasks'
  | 'habits'
  | 'calendar'
  | 'weather'
  | 'money';

export type TabInfo = {
  id: TabId;
  label: string;
  /** Full name for the add sheet (products use "Sentinel <Product>" first, per the brand). */
  name: string;
  description: string;
  icon: IconName;
  /** The route file under (tabs). */
  route: string;
  /** Today and Settings always stay in the dock. */
  fixed?: boolean;
  /** Reads a product's data, which may not be connected yet. */
  product?: 'code' | 'lift' | 'peppers';
  /** Money mode: parked until it comes back, so never offered and dropped from saved docks. */
  moneyMode?: boolean;
};

export const TABS: readonly TabInfo[] = [
  {
    id: 'today',
    label: 'Today',
    name: 'Today',
    description: 'Your day at a glance.',
    icon: 'square.grid.2x2',
    route: 'index',
    fixed: true,
  },
  {
    id: 'tasks',
    label: 'Tasks',
    name: 'Tasks',
    description: 'A quick list for today.',
    icon: 'checklist',
    route: 'tasks',
  },
  {
    id: 'habits',
    label: 'Habits',
    name: 'Habits',
    description: 'Daily habits and streaks.',
    icon: 'flame',
    route: 'habits',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    name: 'Calendar',
    description: 'Your next two weeks, Google included.',
    icon: 'calendar',
    route: 'calendar',
  },
  {
    id: 'weather',
    label: 'Weather',
    name: 'Weather',
    description: 'Now, hourly and 7 days.',
    icon: 'cloud.sun',
    route: 'weather',
  },
  {
    id: 'code',
    label: 'Code',
    name: 'Sentinel Code',
    description: 'Your PCs, plan and Nyx sync.',
    icon: 'desktopcomputer',
    route: 'code',
    product: 'code',
  },
  {
    id: 'lift',
    label: 'Lift',
    name: 'Talos Lift',
    description: 'Your training week.',
    icon: 'dumbbell',
    route: 'lift',
    product: 'lift',
  },
  {
    id: 'peppers',
    label: 'Peppers',
    name: 'Peppers',
    description: 'What you logged today.',
    icon: 'pills',
    route: 'peppers',
    product: 'peppers',
  },
  {
    id: 'money',
    label: 'Goals',
    name: 'Money goals',
    description: 'Savings goals by project.',
    icon: 'dollarsign.circle',
    route: 'money',
    moneyMode: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    name: 'Settings',
    description: 'Account, layout and help.',
    icon: 'gearshape',
    route: 'settings',
    fixed: true,
  },
];

export const TAB_BY_ID = new Map(TABS.map((t) => [t.id, t]));

/** Five fit comfortably across a phone dock. */
export const MAX_DOCK = 5;

/** A first-time user starts with just Today and Settings, and adds the rest. */
export const DEFAULT_DOCK: TabId[] = ['today', 'settings'];

export function isTabId(value: string): value is TabId {
  return TAB_BY_ID.has(value as TabId);
}

/** Drops unknown or repeated ids and makes sure Today and Settings are present. */
export function normalizeDock(ids: readonly string[]): TabId[] {
  const seen = new Set<TabId>();
  const dock: TabId[] = [];
  for (const id of ids) {
    if (isTabId(id) && !seen.has(id) && !TAB_BY_ID.get(id)?.moneyMode) {
      seen.add(id);
      dock.push(id);
    }
  }
  if (!seen.has('today')) dock.unshift('today');
  if (!seen.has('settings')) dock.push('settings');
  return dock.slice(0, Math.max(MAX_DOCK, 2));
}

/** New tabs go just before Settings when it sits at the end, like a home-screen dock. */
export function addToDock(dock: readonly TabId[], id: TabId): TabId[] {
  if (dock.includes(id) || dock.length >= MAX_DOCK) return [...dock];
  const settingsAt = dock.indexOf('settings');
  const next = [...dock];
  if (settingsAt === dock.length - 1) next.splice(settingsAt, 0, id);
  else next.push(id);
  return next;
}

export function removeFromDock(dock: readonly TabId[], id: TabId): TabId[] {
  if (TAB_BY_ID.get(id)?.fixed) return [...dock];
  return dock.filter((d) => d !== id);
}
