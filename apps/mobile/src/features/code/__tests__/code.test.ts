import {
  hasNyxSync,
  isOnline,
  latestNotes,
  parseNyxNotes,
  parseTurns,
  sessionTitle,
  sortDevices,
  toPlan,
} from '../logic/code';
import type { Device } from '../logic/types';

const now = new Date('2026-12-12T12:00:00Z');
const device = (id: string, lastSeenAt: string): Device => ({
  id,
  name: id,
  platform: 'windows',
  appVersion: '0.0.11',
  lastSeenAt,
});

describe('devices', () => {
  it('counts a PC seen in the last five minutes as online', () => {
    expect(isOnline(device('a', '2026-12-12T11:56:00Z'), now)).toBe(true);
    expect(isOnline(device('a', '2026-12-12T11:54:00Z'), now)).toBe(false);
    expect(isOnline(device('a', 'not a date'), now)).toBe(false);
  });

  it('puts online PCs first, then the most recently seen', () => {
    const sorted = sortDevices(
      [
        device('old', '2026-12-01T00:00:00Z'),
        device('online', '2026-12-12T11:59:00Z'),
        device('recent', '2026-12-12T09:00:00Z'),
      ],
      now,
    );
    expect(sorted.map((d) => d.id)).toEqual(['online', 'recent', 'old']);
  });
});

describe('plans', () => {
  it('falls back to free for anything unknown', () => {
    expect(toPlan('pro')).toBe('pro');
    expect(toPlan('gold')).toBe('free');
    expect(toPlan(null)).toBe('free');
  });
  it('syncs Nyx only on Pro and Teams', () => {
    expect(hasNyxSync('pro')).toBe(true);
    expect(hasNyxSync('teams')).toBe(true);
    expect(hasNyxSync('plus')).toBe(false);
    expect(hasNyxSync('free')).toBe(false);
  });
});

describe('Nyx memory', () => {
  it('reads the JSON note list and skips bad entries', () => {
    const raw = JSON.stringify([{ id: 'a', text: 'Canvas lives in D:\\', at: 1 }, { id: 2 }, null]);
    expect(parseNyxNotes(raw)).toEqual([{ id: 'a', text: 'Canvas lives in D:\\', at: 1 }]);
  });
  it('survives empty or broken text', () => {
    expect(parseNyxNotes('')).toEqual([]);
    expect(parseNyxNotes('{oops')).toEqual([]);
    expect(parseNyxNotes('{"a":1}')).toEqual([]);
  });
  it('lists the newest notes first', () => {
    const notes = [
      { id: 'a', text: 'a', at: 1 },
      { id: 'b', text: 'b' },
      { id: 'c', text: 'c', at: 3 },
    ];
    expect(latestNotes(notes, 2).map((n) => n.id)).toEqual(['c', 'a']);
  });
});

describe('Nyx history', () => {
  it('keeps known roles and drops broken turns', () => {
    expect(
      parseTurns([{ role: 'nyx', text: 'hi', at: 5 }, { role: 'robot', text: 'x' }, { text: 1 }]),
    ).toEqual([
      { role: 'nyx', text: 'hi', at: 5 },
      { role: 'you', text: 'x', at: 0 },
    ]);
    expect(parseTurns('nope')).toEqual([]);
  });
  it('titles an untitled conversation from its first line', () => {
    expect(sessionTitle('', [{ role: 'you', text: 'Open my repo\nplease', at: 0 }])).toBe(
      'Open my repo',
    );
    expect(sessionTitle('  Named ', [])).toBe('Named');
    expect(sessionTitle('', [])).toBe('Untitled');
  });
});
