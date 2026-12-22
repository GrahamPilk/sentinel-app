import type { IconName, Span } from '@/design-system';

export type WidgetKind =
  | 'nyx'
  | 'day'
  | 'tasks'
  | 'habits'
  | 'weather'
  | 'calendar'
  | 'code'
  | 'lift'
  | 'peppers'
  | 'money'
  | 'health';

/** strip = a slim full-width line, like Nyx's. */
export type WidgetSize = 'strip' | 'small' | 'wide' | 'large';

/** In grid units: two columns, rows half a square tall, so a strip is one row. */
export const SIZE_SPAN: Record<WidgetSize, Span> = {
  strip: { w: 2, h: 1 },
  small: { w: 1, h: 2 },
  wide: { w: 2, h: 2 },
  large: { w: 2, h: 4 },
};

export type WidgetInfo = {
  kind: WidgetKind;
  title: string;
  description: string;
  icon: IconName;
  /** Sizes it can take, smallest first. */
  sizes: readonly WidgetSize[];
  product?: 'code' | 'lift' | 'peppers';
  /** Money mode: parked until it comes back, so never offered and dropped from saved layouts. */
  moneyMode?: boolean;
};

export const WIDGETS: readonly WidgetInfo[] = [
  {
    kind: 'nyx',
    title: 'Nyx',
    description: 'Her read on your day.',
    icon: 'sparkles',
    sizes: ['strip', 'wide'],
  },
  {
    kind: 'day',
    title: 'Your day',
    description: 'Everything you finish lights up the planet.',
    icon: 'circle.hexagongrid',
    sizes: ['wide', 'large'],
  },
  {
    kind: 'tasks',
    title: 'Tasks',
    description: 'What’s left today.',
    icon: 'checklist',
    sizes: ['small', 'wide', 'large'],
  },
  {
    kind: 'habits',
    title: 'Habits',
    description: 'Tick off today’s habits.',
    icon: 'flame',
    sizes: ['wide', 'large'],
  },
  {
    kind: 'weather',
    title: 'Weather',
    description: 'Now and the next hours.',
    icon: 'cloud.sun',
    sizes: ['small', 'wide'],
  },
  {
    kind: 'calendar',
    title: 'Calendar',
    description: 'Up next, Google included.',
    icon: 'calendar',
    sizes: ['small', 'wide', 'large'],
  },
  {
    kind: 'code',
    title: 'Sentinel Code',
    description: 'PCs online.',
    icon: 'desktopcomputer',
    sizes: ['small', 'wide'],
    product: 'code',
  },
  {
    kind: 'health',
    title: 'Readiness',
    description: 'Sleep, HRV and resting heart rate from Apple or Google Health.',
    icon: 'heart.text.square',
    sizes: ['small', 'wide'],
  },
  {
    kind: 'lift',
    title: 'Talos Lift',
    description: 'Your training week.',
    icon: 'dumbbell',
    sizes: ['small', 'wide'],
    product: 'lift',
  },
  {
    kind: 'peppers',
    title: 'Peppers',
    description: 'Logged today.',
    icon: 'pills',
    sizes: ['small', 'wide'],
    product: 'peppers',
  },
  {
    kind: 'money',
    title: 'Goals',
    description: 'Money goals by project.',
    icon: 'dollarsign.circle',
    sizes: ['small', 'wide', 'large'],
    moneyMode: true,
  },
];

export const WIDGET_BY_KIND = new Map(WIDGETS.map((w) => [w.kind, w]));

export type HomeItem = { id: string; kind: WidgetKind; size: WidgetSize };

/** What a first-time user sees: Nyx, the weather, what's next, and a list to fill. */
export const DEFAULT_HOME: HomeItem[] = [
  { id: 'nyx', kind: 'nyx', size: 'strip' },
  { id: 'day', kind: 'day', size: 'wide' },
  { id: 'weather', kind: 'weather', size: 'small' },
  { id: 'calendar', kind: 'calendar', size: 'small' },
  { id: 'tasks', kind: 'tasks', size: 'wide' },
  { id: 'habits', kind: 'habits', size: 'wide' },
];

/** The next size up, wrapping back to the smallest. */
export function nextSize(kind: WidgetKind, size: WidgetSize): WidgetSize {
  const sizes = WIDGET_BY_KIND.get(kind)?.sizes ?? ['wide'];
  const at = sizes.indexOf(size);
  return sizes[(at + 1) % sizes.length] ?? size;
}

export function isWidgetKind(value: string): value is WidgetKind {
  return WIDGET_BY_KIND.has(value as WidgetKind);
}

/** Keeps known widgets in allowed sizes, once each. */
export function normalizeHome(items: readonly HomeItem[]): HomeItem[] {
  const seen = new Set<WidgetKind>();
  return items.flatMap((item) => {
    const info = WIDGET_BY_KIND.get(item.kind);
    if (!info || info.moneyMode || seen.has(item.kind)) return [];
    seen.add(item.kind);
    const size = info.sizes.includes(item.size) ? item.size : info.sizes[0]!;
    return [{ id: item.kind, kind: item.kind, size }];
  });
}
