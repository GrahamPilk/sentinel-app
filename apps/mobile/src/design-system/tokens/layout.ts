export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Corners stay at 4 to 6px (sentinel-brand). */
export const radii = { sm: 4, md: 6 } as const;

/** Phone gutter from the brand rules. */
export const gutter = 16;

/** Small, quick motion only. */
export const motion = { fast: 120, base: 180 } as const;
