export type MoneyGoal = {
  id: string;
  /** The project it belongs to, such as "Sentinel" or "House". */
  project: string;
  title: string;
  /** Whole dollars. */
  target: number;
  saved: number;
  createdAt: number;
};

export function progress(goal: { saved: number; target: number }): number {
  return goal.target > 0 ? Math.min(1, Math.max(0, goal.saved / goal.target)) : 0;
}

/** "$950", "$12.5k", "$250k". */
export function formatMoney(amount: number): string {
  const abs = Math.abs(amount);
  const text =
    abs >= 10_000
      ? `$${(abs / 1000).toFixed(abs >= 100_000 ? 0 : 1).replace(/\.0$/, '')}k`
      : `$${abs.toLocaleString('en-US')}`;
  return amount < 0 ? `-${text}` : text;
}

/** Goals grouped by project, projects in the order they were first used. */
export function byProject(goals: readonly MoneyGoal[]) {
  const groups = new Map<string, MoneyGoal[]>();
  for (const goal of [...goals].sort((a, b) => a.createdAt - b.createdAt)) {
    const list = groups.get(goal.project) ?? [];
    list.push(goal);
    groups.set(goal.project, list);
  }
  return [...groups.entries()].map(([project, list]) => ({
    project,
    goals: list,
    saved: list.reduce((sum, g) => sum + g.saved, 0),
    target: list.reduce((sum, g) => sum + g.target, 0),
  }));
}

/** "12,500", "$12.5k" or "-200" to whole dollars; null when it isn't a number. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[$,\s]/g, '').toLowerCase();
  const match = /^(-?\d+(?:\.\d+)?)(k)?$/.exec(cleaned);
  if (!match) return null;
  return Math.round(Number(match[1]) * (match[2] ? 1000 : 1));
}
