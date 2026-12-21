import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  EmptyState,
  PressableScale,
  Screen,
  spacing,
  StatRow,
  StatTile,
  Text,
  TextField,
} from '@/design-system';

import { GoalBar } from '../components/GoalBar';
import { byProject, formatMoney, parseAmount, progress, type MoneyGoal } from '../logic/goals';
import { useMoneyStore } from '../store/moneyStore';

/** Money mode: savings goals, grouped by project, kept on this phone. */
export function MoneyScreen() {
  const goals = useMoneyStore((s) => s.goals);
  const add = useMoneyStore((s) => s.add);
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('');
  const [target, setTarget] = useState('');
  const groups = byProject(goals);
  const saved = goals.reduce((sum, g) => sum + g.saved, 0);
  const total = goals.reduce((sum, g) => sum + g.target, 0);
  const amount = parseAmount(target);

  const submit = () => {
    if (amount && add({ title, project, target: amount })) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTitle('');
      setTarget('');
    }
  };

  return (
    <Screen eyebrow="Money mode" title="Goals">
      {goals.length > 0 ? (
        <StatRow>
          <StatTile label="Saved" value={formatMoney(saved)} emphasis />
          <StatTile label="Goal" value={formatMoney(total)} />
          <StatTile
            label="Done"
            value={`${Math.round(progress({ saved, target: total }) * 100)}%`}
          />
        </StatRow>
      ) : null}

      {groups.length === 0 ? (
        <Card>
          <EmptyState
            title="No goals yet"
            body="Add one below. Group them by project: Sentinel, the house, a trip."
          />
        </Card>
      ) : (
        groups.map((group) => (
          <Card
            key={group.project}
            label={group.project}
            right={
              <Text variant="label" tone="secondary">
                {formatMoney(group.saved)} / {formatMoney(group.target)}
              </Text>
            }
          >
            {group.goals.map((goal) => (
              <GoalRow key={goal.id} goal={goal} />
            ))}
          </Card>
        ))
      )}

      <Card label="New goal">
        <TextField label="What for" value={title} onChangeText={setTitle} placeholder="New PC" />
        <TextField
          label="Project"
          value={project}
          onChangeText={setProject}
          placeholder="Sentinel"
        />
        <TextField
          label="Target"
          value={target}
          onChangeText={setTarget}
          placeholder="$2,500 or 2.5k"
          keyboardType="numbers-and-punctuation"
          onSubmitEditing={submit}
        />
        <Button label="Add goal" onPress={submit} disabled={!title.trim() || !amount} />
      </Card>
    </Screen>
  );
}

function GoalRow({ goal }: { goal: MoneyGoal }) {
  const deposit = useMoneyStore((s) => s.deposit);
  const remove = useMoneyStore((s) => s.remove);
  const value = progress(goal);

  const addAmount = () =>
    Alert.prompt(
      `Add to ${goal.title}`,
      'Use a minus to take some back.',
      (text) => {
        const n = parseAmount(text);
        if (n) {
          deposit(goal.id, n);
          if (goal.saved + n >= goal.target && goal.saved < goal.target) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      },
      'plain-text',
      '',
      'numbers-and-punctuation',
    );

  const confirmRemove = () =>
    Alert.alert(`Delete ${goal.title}?`, 'Only from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(goal.id) },
    ]);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${goal.title}: ${formatMoney(goal.saved)} of ${formatMoney(goal.target)}`}
      accessibilityHint="Adds money. Hold to delete."
      onPress={addAmount}
      onLongPress={confirmRemove}
      scaleTo={0.98}
      style={styles.goal}
    >
      <View style={styles.goalTop}>
        <Text variant="bodyStrong" style={styles.flex} numberOfLines={1}>
          {value >= 1 ? `${goal.title} ✓` : goal.title}
        </Text>
        <Text variant="mono" tone="secondary">
          {formatMoney(goal.saved)} / {formatMoney(goal.target)}
        </Text>
      </View>
      <GoalBar value={value} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  goal: { gap: spacing.sm, paddingVertical: spacing.xs },
  goalTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
