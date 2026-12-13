/**
 * Sentinel brand colors (sentinel-core, sentinel-brand skill). This is the only file in the app
 * that may hold raw hex: a test fails the build on hex anywhere else under src/.
 */
export const colors = {
  /** Page background, near-black. */
  bg: '#0a0a0b',
  /** Raised surfaces. */
  panel: '#111113',
  /** A surface on a panel: inputs, pressed rows, the dock. */
  panelHigh: '#17171a',
  /** 1px borders. */
  line: '#232327',
  /** A stronger border for focus and edit mode. */
  lineStrong: '#34343a',
  /** Primary text. */
  fg: '#ececee',
  /** Secondary text. */
  muted: '#8b8b93',
  /** Tertiary text and placeholders. Lightest grey that still reads 4.5:1 on every surface. */
  faint: '#808088',
  /** The one brand accent: Nyx, active and focus states. Use once per view. */
  nyx: '#f71c68',
  /** Nyx's accent at low strength, for her chat bubbles and glows. */
  nyxTint: '#2a0d18',
  /** Nyx's eyes and success moments only. */
  nyxMint: '#89e8b2',
  /** Status colors stay muted and clearly different from nyx. */
  ok: '#5fae86',
  warn: '#c9a24a',
  error: '#d06a5a',
  /** Chart series: rain stays a cool muted blue, UV a warm amber. */
  rain: '#6f9fd8',
  uv: '#d9a443',
  /** Text on a nyx-filled surface. */
  onNyx: '#ffffff',
  /** Dims the page behind a sheet. */
  scrim: 'rgba(0,0,0,0.6)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;
