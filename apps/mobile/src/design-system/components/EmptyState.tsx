import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '../tokens';
import { Text } from './Text';

type EmptyStateProps = { title: string; body?: string; action?: ReactNode };

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <Text variant="bodyStrong">{title}</Text>
      {body ? (
        <Text variant="footnote" tone="secondary">
          {body}
        </Text>
      ) : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, paddingVertical: spacing.sm },
});
