import type { Device, NyxNote, NyxTurn, Plan } from './types';

/** Sentinel Code's sidecar checks in every minute while it runs; five quiet minutes means off. */
export const ONLINE_WINDOW_MS = 5 * 60_000;

export function isOnline(device: Pick<Device, 'lastSeenAt'>, now: Date = new Date()): boolean {
  const seen = new Date(device.lastSeenAt).getTime();
  return !Number.isNaN(seen) && now.getTime() - seen <= ONLINE_WINDOW_MS;
}

/** Online first, then most recently seen. */
export function sortDevices(devices: Device[], now: Date = new Date()): Device[] {
  return [...devices].sort((a, b) => {
    const online = Number(isOnline(b, now)) - Number(isOnline(a, now));
    return online || b.lastSeenAt.localeCompare(a.lastSeenAt);
  });
}

export function toPlan(value: unknown): Plan {
  return value === 'plus' || value === 'pro' || value === 'teams' ? value : 'free';
}

export function planLabel(plan: Plan): string {
  return { free: 'Free', plus: 'Plus', pro: 'Pro', teams: 'Teams' }[plan];
}

/** Nyx history and memory sync are part of Sentinel Code Pro (and Teams). */
export function hasNyxSync(plan: Plan): boolean {
  return plan === 'pro' || plan === 'teams';
}

/**
 * Desktop stores Nyx's notes as a JSON list in a text column. Anything malformed is skipped
 * rather than crashing the tab, since another computer may be on a newer format.
 */
export function parseNyxNotes(raw: string | null | undefined): NyxNote[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): NyxNote[] => {
      const note = item as Partial<NyxNote> | null;
      if (!note || typeof note.id !== 'string' || typeof note.text !== 'string') return [];
      return [
        { id: note.id, text: note.text, at: typeof note.at === 'number' ? note.at : undefined },
      ];
    });
  } catch {
    return [];
  }
}

/** Newest note first; notes without a time keep their order at the end. */
export function latestNotes(notes: NyxNote[], count: number): NyxNote[] {
  return [...notes].sort((a, b) => (b.at ?? -1) - (a.at ?? -1)).slice(0, count);
}

export function parseTurns(value: unknown): NyxTurn[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): NyxTurn[] => {
    const turn = item as Partial<NyxTurn> | null;
    if (!turn || typeof turn.text !== 'string') return [];
    const role = turn.role === 'nyx' || turn.role === 'action' ? turn.role : 'you';
    return [{ role, text: turn.text, at: typeof turn.at === 'number' ? turn.at : 0 }];
  });
}

/** A title for a conversation that has none: its first line, cut short. */
export function sessionTitle(title: string, turns: NyxTurn[]): string {
  if (title.trim()) return title.trim();
  const first = turns.find((t) => t.role === 'you')?.text ?? turns[0]?.text ?? '';
  const line = first.trim().split('\n')[0] ?? '';
  return line.length > 60 ? `${line.slice(0, 57)}...` : line || 'Untitled';
}
