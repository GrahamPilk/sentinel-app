import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, constellation, ListRow, Planet, Screen, Text } from '@/design-system';

import { useDayTally } from '../hooks/useDay';

const SOURCE: Record<string, string> = {
  task: 'Task',
  habit: 'Habit',
  lift: 'Talos',
  peppers: 'Peppers',
};

/** Today's constellation full screen, with what lit each point. */
export function DayScreen() {
  const { done, planned, seed } = useDayTally();
  const lit = constellation(done.length, seed);
  return (
    <Screen eyebrow="Your day" title={`${done.length} of ${planned} lit`}>
      <View style={styles.planet}>
        <Planet size={340} lit={lit} hold={lit} label="Today's constellation" />
      </View>
      {done.length > 0 ? (
        <Card label="What lit it" flush>
          {done.map((item, index) => (
            <ListRow
              key={item.key}
              title={item.label}
              detail={SOURCE[item.source]}
              first={index === 0}
            />
          ))}
        </Card>
      ) : (
        <Text tone="secondary" style={styles.center}>
          Finish a task, tick a habit or log a workout and a point lights up. Every day draws a new
          shape.
        </Text>
      )}
      <Button label="Week in review" variant="secondary" onPress={() => router.push('/recap')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  planet: { alignItems: 'center', marginVertical: -24 },
  center: { textAlign: 'center' },
});
