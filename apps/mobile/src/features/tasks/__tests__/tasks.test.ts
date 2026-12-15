import { cleanTitle, taskCounts, visibleTasks, type Task } from '../logic/tasks';

const now = new Date(2026, 11, 13, 15, 0);
const at = (h: number, day = 13) => new Date(2026, 11, day, h).getTime();
const task = (id: string, created: number, doneAt: number | null = null): Task => ({
  id,
  title: id,
  done: doneAt !== null,
  createdAt: created,
  doneAt,
});

test('cleanTitle trims, squashes spaces and refuses blanks', () => {
  expect(cleanTitle('  ship   the  app ')).toBe('ship the app');
  expect(cleanTitle('   ')).toBeNull();
  expect(cleanTitle('x'.repeat(300))).toHaveLength(200);
});

test('open tasks first, then today’s done tasks; older done tasks drop off', () => {
  const tasks = [
    task('b', at(10)),
    task('a', at(9)),
    task('done-today', at(8), at(12)),
    task('done-yesterday', at(8, 12), at(20, 12)),
  ];
  expect(visibleTasks(tasks, now).map((t) => t.id)).toEqual(['a', 'b', 'done-today']);
  expect(taskCounts(tasks, now)).toEqual({ open: 2, doneToday: 1 });
});
