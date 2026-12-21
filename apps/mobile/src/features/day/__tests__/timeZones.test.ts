import { scheduleBrief } from '@/features/brief/api/briefSchedule';
import { lastDays, streak, type Habit } from '@/features/habits';
import { heatmapWeeks } from '@/design-system';
import { summarizeLift } from '@/features/lift/logic/lift';
import { summarizePeppers } from '@/features/peppers';
import * as Notifications from 'expo-notifications';

import { dayTally, weekRecap } from '../logic/day';

// Break-it check A10: change the time zone (travel, or a daylight-saving switch). Habit streaks,
// heatmaps, the morning brief time and the weekly recap all stay right.

jest.mock('expo-notifications', () => ({
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));

// jest.config.js runs the suite in America/New_York, a zone with daylight saving.
beforeAll(() => {
  // Guard: these checks only mean something where the clocks change.
  expect(new Date(2026, 0, 15).getTimezoneOffset()).not.toBe(
    new Date(2026, 6, 15).getTimezoneOffset(),
  );
});

const habit = (done: string[]): Habit => ({ id: 'h', name: 'Read', done, createdAt: 0 });
const keys = (dates: Date[]) =>
  dates.map(
    (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  );

describe('A10 new time zone', () => {
  it('a streak survives flying east into tomorrow', () => {
    // Days are stored as local dates, so a phone that jumps a zone keeps them. Landing in Tokyo
    // it's already the 21st: not done yet today keeps yesterday's streak.
    const h = habit(['2026-12-18', '2026-12-19', '2026-12-20']);
    expect(streak(h, new Date(2026, 11, 20, 22))).toBe(3);
    expect(streak(h, new Date(2026, 11, 21, 15))).toBe(3);
  });

  it('habit days and heatmaps step one calendar day at a time across both clock changes', () => {
    for (const today of [new Date(2026, 2, 12, 9), new Date(2026, 10, 4, 9)]) {
      const days = keys(lastDays(14, today));
      expect(new Set(days).size).toBe(14);
      const weeks = heatmapWeeks(6, today)
        .flat()
        .filter((d): d is Date => d !== null);
      const heat = keys(weeks);
      expect(new Set(heat).size).toBe(heat.length);
      expect(
        weeks.every((d, i) => i === 0 || d.getDay() === (weeks[i - 1]!.getDay() + 1) % 7),
      ).toBe(true);
      expect(heat[heat.length - 1]).toBe(keys([today])[0]);
    }
  });

  it('a streak runs straight through the daylight-saving night', () => {
    const h = habit(['2026-03-06', '2026-03-07', '2026-03-08', '2026-03-09']);
    expect(streak(h, new Date(2026, 2, 9, 20))).toBe(4);
    const fall = habit(['2026-10-31', '2026-11-01', '2026-11-02']);
    expect(streak(fall, new Date(2026, 10, 2, 20))).toBe(3);
  });

  it('the weekly recap counts seven whole days in a daylight-saving week', () => {
    for (const [now, from] of [
      [new Date(2026, 2, 10, 21), '2026-03-04'],
      [new Date(2026, 10, 3, 21), '2026-10-28'],
    ] as const) {
      const days = [
        '2026-03-04',
        '2026-03-08',
        '2026-03-10',
        '2026-10-28',
        '2026-11-01',
        '2026-11-03',
      ];
      const recap = weekRecap({
        tasks: [],
        habits: [habit(days)],
        workouts: [],
        peppers: [],
        now,
      });
      expect(keys([recap.from])[0]).toBe(from);
      expect(recap.from.getHours()).toBe(0);
      expect(recap.to.getHours()).toBe(0);
      expect(recap.perDay).toHaveLength(7);
      expect(recap.habitDays).toBe(3);
      expect(recap.perDay[0]).toBe(1);
      expect(recap.perDay[6]).toBe(1);
    }
  });

  it("today's tally covers all 25 hours of the day the clocks go back", () => {
    const now = new Date(2026, 10, 1, 12);
    const task = (id: string, doneAt: Date) => ({
      id,
      title: id,
      done: true,
      createdAt: 0,
      doneAt: doneAt.getTime(),
    });
    const tally = dayTally({
      tasks: [
        task('late', new Date(2026, 10, 1, 23, 30)),
        task('tomorrow', new Date(2026, 10, 2, 0, 30)),
      ],
      habits: [],
      workouts: [],
      peppers: [],
      now,
    });
    expect(tally.done.map((d) => d.label)).toEqual(['late']);
  });

  it('a weekly training streak is not broken by the spring-forward week', () => {
    const w = (date: Date) => ({
      id: date.toISOString(),
      name: 'Push',
      startedAt: date.toISOString(),
      endedAt: new Date(date.getTime() + 3_600_000).toISOString(),
    });
    const summary = summarizeLift(
      [w(new Date(2026, 1, 25, 18)), w(new Date(2026, 2, 4, 18)), w(new Date(2026, 2, 11, 18))],
      new Date(2026, 2, 11, 20),
    );
    expect(summary.weekStreak).toBe(3);
  });

  it("Peppers' week keeps its first day in the week the clocks go back", () => {
    const summary = summarizePeppers(
      [{ domain: 'doses', id: '1', occurredAt: new Date(2026, 9, 28, 0, 30).toISOString() }],
      new Date(2026, 10, 3, 12),
    );
    expect(summary.week).toBe(1);
  });

  it('the morning brief is set by local clock time, so it follows you to a new zone', async () => {
    await scheduleBrief({ enabled: true, hour: 7, minute: 30, prompt: '' } as never);
    const call = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls[0]![0];
    expect(call.trigger).toEqual({ type: 'daily', hour: 7, minute: 30 });
  });
});
