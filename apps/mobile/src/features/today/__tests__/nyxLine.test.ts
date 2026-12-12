import { daysSince, greeting, nyxLine, type NyxSignals } from '../logic/nyxLine';

const base: NyxSignals = {
  now: new Date(2026, 11, 12, 14, 0),
  pcsOnline: 0,
  daysSinceWorkout: null,
  workoutsThisWeek: null,
  peppersToday: null,
};

describe('nyxLine', () => {
  it('joins late-night coding with skipped training first', () => {
    expect(
      nyxLine({ ...base, now: new Date(2026, 11, 12, 3, 0), pcsOnline: 1, daysSinceWorkout: 5 }),
    ).toBe('Still coding at 3am, and no lift in 5 days. I see you.');
  });
  it('nudges after a week without lifting', () => {
    expect(nyxLine({ ...base, daysSinceWorkout: 9 })).toMatch(/No lift in 9 days/);
  });
  it('notices a strong week', () => {
    expect(nyxLine({ ...base, daysSinceWorkout: 0, workoutsThisWeek: 4 })).toBe(
      '4 sessions this week. Okay, show-off.',
    );
  });
  it('pluralises Peppers entries', () => {
    expect(nyxLine({ ...base, peppersToday: 1 })).toMatch(/^1 entry in Peppers/);
    expect(nyxLine({ ...base, peppersToday: 3 })).toMatch(/^3 entries in Peppers/);
  });
  it('mentions online PCs, then falls back to a quiet line', () => {
    expect(nyxLine({ ...base, pcsOnline: 2 })).toBe("2 PCs online. I'm keeping an eye on them.");
    expect(nyxLine(base)).toBe("Quiet so far. I'm watching.");
  });
});

test('daysSince', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  expect(daysSince('2026-12-10T11:00:00Z', now)).toBe(2);
  expect(daysSince(null, now)).toBeNull();
});

test('greeting', () => {
  expect(greeting(new Date(2026, 0, 1, 2))).toBe('Up late');
  expect(greeting(new Date(2026, 0, 1, 9))).toBe('Good morning');
  expect(greeting(new Date(2026, 0, 1, 15))).toBe('Good afternoon');
  expect(greeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
});
