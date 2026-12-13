import { StyleSheet, View } from 'react-native';

import { spacing, Text } from '@/design-system';

/** A widget's quiet empty or set-up state. Tapping the widget opens the full view to act. */
export function Hint({ title, body }: { title: string; body?: string }) {
  return (
    <View style={styles.wrap}>
      <Text variant="bodyStrong" numberOfLines={2}>
        {title}
      </Text>
      {body ? (
        <Text variant="caption" tone="secondary" numberOfLines={3}>
          {body}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', gap: spacing.xxs },
});
