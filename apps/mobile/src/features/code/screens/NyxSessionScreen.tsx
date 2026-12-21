import { StyleSheet, View } from 'react-native';

import { Card, colors, EmptyState, Screen, spacing, Text } from '@/design-system';
import { timeAgo } from '@/lib/time';

import { useNyxSession } from '../hooks/useCode';
import { sessionTitle } from '../logic/code';

export function NyxSessionScreen({ id }: { id: string }) {
  const session = useNyxSession(id);
  if (session.isPending) return <Screen>{null}</Screen>;
  if (!session.data) {
    return (
      <Screen>
        <EmptyState title="Conversation not found" body="It may have been deleted on your PC." />
      </Screen>
    );
  }
  const { title, turns, startedAt } = session.data;
  return (
    <Screen title={sessionTitle(title, turns)} subtitle={timeAgo(startedAt)}>
      <View style={styles.turns}>
        {turns.map((turn, index) =>
          turn.role === 'action' ? (
            <Text key={index} variant="mono" tone="secondary">
              {`> ${turn.text}`}
            </Text>
          ) : (
            <Card key={index} style={turn.role === 'nyx' ? styles.nyx : undefined}>
              <Text variant="label" tone={turn.role === 'nyx' ? 'accent' : 'secondary'}>
                {turn.role === 'nyx' ? 'Nyx' : 'You'}
              </Text>
              <Text>{turn.text}</Text>
            </Card>
          ),
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  turns: { gap: spacing.md },
  nyx: { borderColor: colors.line, borderLeftColor: colors.nyx, borderLeftWidth: 2 },
});
