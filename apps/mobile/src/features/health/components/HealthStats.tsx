import { StatRow, StatTile } from '@/design-system';

import { formatSleep, type HealthSummary } from '../logic/health';

/** Sleep, steps, resting heart rate and HRV for today, as one hairline panel. */
export function HealthStats({ summary }: { summary: HealthSummary }) {
  const t = summary.today;
  return (
    <StatRow>
      <StatTile
        label="Sleep"
        value={t.sleepMinutes !== null ? formatSleep(t.sleepMinutes) : '—'}
        hint="last night"
      />
      <StatTile
        label="Steps"
        value={t.steps !== null ? t.steps.toLocaleString() : '—'}
        hint={summary.stepsAvg !== null ? `avg ${summary.stepsAvg.toLocaleString()}` : 'today'}
      />
      <StatTile
        label="Resting HR"
        value={t.restingHr !== null ? String(Math.round(t.restingHr)) : '—'}
        hint="bpm"
      />
      <StatTile label="HRV" value={t.hrv !== null ? String(Math.round(t.hrv)) : '—'} hint="ms" />
    </StatRow>
  );
}
