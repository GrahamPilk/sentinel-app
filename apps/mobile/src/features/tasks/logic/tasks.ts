export type Task = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
  doneAt: number | null;
};

export const TASK_MAX_CHARS = 200;

export function cleanTitle(raw: string): string | null {
  const title = raw.trim().replace(/\s+/g, ' ').slice(0, TASK_MAX_CHARS);
  return title || null;
}

/** Open tasks oldest first, then tasks done today newest first. Older done tasks drop off. */
export function visibleTasks(tasks: Task[], now: Date = new Date()): Task[] {
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const open = tasks.filter((t) => !t.done).sort((a, b) => a.createdAt - b.createdAt);
  const doneToday = tasks
    .filter((t) => t.done && (t.doneAt ?? 0) >= dayStart.getTime())
    .sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
  return [...open, ...doneToday];
}

export function taskCounts(tasks: Task[], now: Date = new Date()) {
  const visible = visibleTasks(tasks, now);
  return {
    open: visible.filter((t) => !t.done).length,
    doneToday: visible.filter((t) => t.done).length,
  };
}
