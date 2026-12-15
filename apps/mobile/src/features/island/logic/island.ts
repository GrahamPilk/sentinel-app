/** What the Live Activity shows. Colours ride along because the widget can't import tokens. */
export type IslandProps = {
  status: string;
  line: string;
  /** file:// URL of the current planet frame in the shared widgets folder. */
  planet: string;
  fg: string;
  accent: string;
};

export type IslandState = 'idle' | 'listening' | 'thinking' | 'speaking';

export const PLANET_FRAMES = 12;

export function statusWord(state: IslandState): string {
  switch (state) {
    case 'listening':
      return 'Listening';
    case 'thinking':
      return 'Thinking';
    case 'speaking':
      return 'Talking';
    default:
      return 'Ready';
  }
}

/** Frames per second the planet turns at in each state: calm when idle, fast while thinking. */
export function frameRate(state: IslandState): number {
  return state === 'thinking' ? 4 : state === 'speaking' ? 2.5 : state === 'listening' ? 1.5 : 0.5;
}

/** Last line, trimmed for a two-line slot. */
export function islandLine(text: string, max = 90): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

export function frameName(i: number): string {
  return `planet-${String(((i % PLANET_FRAMES) + PLANET_FRAMES) % PLANET_FRAMES).padStart(2, '0')}.png`;
}
