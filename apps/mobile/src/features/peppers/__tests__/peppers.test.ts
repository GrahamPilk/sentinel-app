import { domainLabel, summarizePeppers, type PeppersEntry } from '../logic/peppers';

const now = new Date(2026, 11, 12, 18, 0);
const entry = (domain: string, day: number, hour = 9): PeppersEntry => ({
  domain,
  id: `${domain}-${day}-${hour}`,
  occurredAt: new Date(2026, 11, day, hour).toISOString(),
});

test('domainLabel', () => {
  expect(domainLabel('side_effects')).toBe('Side effects');
  expect(domainLabel('doses')).toBe('Doses');
  expect(domainLabel('')).toBe('Other');
});

test('summarizePeppers counts today, the last 7 days and each kind', () => {
  const summary = summarizePeppers(
    [
      entry('doses', 12, 8),
      entry('doses', 12, 20),
      entry('doses', 9),
      entry('side_effects', 10),
      entry('doses', 4),
      { domain: 'doses', id: 'undated', occurredAt: null },
    ],
    now,
  );
  expect(summary.today).toBe(2);
  expect(summary.week).toBe(4);
  expect(summary.byDomain).toEqual([
    { domain: 'doses', label: 'Doses', count: 3 },
    { domain: 'side_effects', label: 'Side effects', count: 1 },
  ]);
  expect(summary.lastAt).toBe(new Date(2026, 11, 12, 20).toISOString());
});
