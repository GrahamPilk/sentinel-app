import { router } from 'expo-router';

import { Card, ListRow, Screen, StatRow, StatTile } from '@/design-system';
import { isOnline, useDevices, usePlan } from '@/features/code';
import { formatMinutes, useLift } from '@/features/lift';
import { usePeppers } from '@/features/peppers';
import { useTabsStore } from '@/features/tabs';
import { timeAgo } from '@/lib/time';

import { NyxCard } from '../components/NyxCard';
import { daysSince, greeting, nyxLine } from '../logic/nyxLine';

/** The Life Dashboard v0: today across every product the user switched on. */
export function TodayScreen() {
  const enabled = useTabsStore((s) => s.enabled);
  const devices = useDevices();
  const plan = usePlan();
  const lift = useLift();
  const peppers = usePeppers();
  const now = new Date();

  const pcs = devices.data ?? [];
  const online = pcs.filter((d) => isOnline(d, now)).length;
  const liftOn = enabled.lift && lift.connected !== false;
  const peppersOn = enabled.peppers && peppers.connected === true;
  const liftSummary = liftOn ? lift.summary : null;
  const peppersSummary = peppersOn ? peppers.summary : null;

  const line = nyxLine({
    now,
    pcsOnline: enabled.code ? online : 0,
    daysSinceWorkout: liftSummary ? daysSince(liftSummary.last?.startedAt, now) : null,
    workoutsThisWeek: liftSummary?.workoutsThisWeek ?? null,
    peppersToday: peppersSummary?.today ?? null,
  });

  const refresh = () => {
    void devices.refetch();
    void plan.refetch();
    void lift.refetch();
    void peppers.refetch();
  };

  return (
    <Screen
      title={greeting(now)}
      subtitle={now.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })}
      onRefresh={refresh}
      refreshing={devices.isRefetching || lift.isRefetching}
    >
      <NyxCard line={line} />
      <StatRow>
        {enabled.code ? (
          <StatTile label="PCs online" value={`${online}/${pcs.length}`} hint="Sentinel Code" />
        ) : null}
        {liftSummary ? (
          <StatTile
            label="Lift"
            value={String(liftSummary.workoutsThisWeek)}
            hint={`this week · ${formatMinutes(liftSummary.minutesThisWeek)}`}
          />
        ) : null}
        {liftSummary ? (
          <StatTile label="Streak" value={`${liftSummary.weekStreak}w`} hint="weeks trained" />
        ) : null}
        {peppersSummary ? (
          <StatTile label="Peppers" value={String(peppersSummary.today)} hint="entries today" />
        ) : null}
      </StatRow>
      <Card label="Jump to" flush>
        {enabled.code ? (
          <ListRow
            first
            title="Sentinel Code"
            subtitle={pcs.length ? `${pcs.length} PCs` : 'No PCs yet'}
            onPress={() => router.navigate('/code')}
          />
        ) : null}
        {liftOn ? (
          <ListRow
            first={!enabled.code}
            title="Talos Lift"
            subtitle={liftSummary?.last ? liftSummary.last.name : 'No workouts yet'}
            detail={liftSummary?.last ? timeAgo(liftSummary.last.startedAt, now) : undefined}
            onPress={() => router.navigate('/lift')}
          />
        ) : null}
        {peppersOn ? (
          <ListRow
            first={!enabled.code && !liftOn}
            title="Peppers"
            subtitle={
              peppersSummary?.week
                ? `${peppersSummary.week} entries this week`
                : 'Nothing this week'
            }
            onPress={() => router.navigate('/peppers')}
          />
        ) : null}
        <ListRow
          first={!enabled.code && !liftOn && !peppersOn}
          title="Pick your tabs"
          subtitle="Choose which products show here"
          onPress={() => router.navigate('/you')}
        />
      </Card>
    </Screen>
  );
}
