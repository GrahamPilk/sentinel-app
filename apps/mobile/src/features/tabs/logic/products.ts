/** Products the user can switch on as tabs. Today and You are always there. */
export type ProductTab = 'code' | 'lift' | 'peppers';

export type ProductInfo = {
  id: ProductTab;
  /** Full product name, used the first time it appears (sentinel-brand). */
  name: string;
  /** Short tab label. */
  label: string;
  description: string;
};

export const PRODUCTS: readonly ProductInfo[] = [
  {
    id: 'code',
    name: 'Sentinel Code',
    label: 'Code',
    description: 'Your PCs, your plan, and Nyx synced from desktop.',
  },
  {
    id: 'lift',
    name: 'Talos Lift',
    label: 'Lift',
    description: 'Your training week from Talos.',
  },
  {
    id: 'peppers',
    name: 'Peppers',
    label: 'Peppers',
    description: 'What you logged in Peppers Coaching.',
  },
];

export type EnabledTabs = Record<ProductTab, boolean>;

export const DEFAULT_ENABLED: EnabledTabs = { code: true, lift: true, peppers: true };

/**
 * A product tab shows when the user switched it on and its data is reachable. A product whose
 * schema isn't exposed yet (Peppers before 1.7) stays hidden instead of showing an error.
 */
export function isTabVisible(
  id: ProductTab,
  enabled: EnabledTabs,
  connected: Partial<Record<ProductTab, boolean>>,
): boolean {
  return enabled[id] && connected[id] !== false;
}
