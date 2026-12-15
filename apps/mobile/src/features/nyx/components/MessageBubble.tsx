import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, radii, spacing, Text } from '@/design-system';

import type { NyxMessage } from '../logic/conversation';

export function MessageBubble({ message }: { message: NyxMessage }) {
  const mine = message.role === 'you';
  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      style={[styles.row, mine ? styles.mineRow : styles.nyxRow]}
    >
      <View
        style={[styles.bubble, mine ? styles.mine : styles.nyx, message.failed && styles.failed]}
        accessible
        accessibilityLabel={`${mine ? 'You' : 'Nyx'}: ${message.text}`}
      >
        <Text variant="body" tone={message.failed ? 'secondary' : 'primary'} selectable>
          {message.text}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: spacing.xs },
  mineRow: { justifyContent: 'flex-end', paddingLeft: spacing.xxl },
  nyxRow: { justifyContent: 'flex-start', paddingRight: spacing.xxl },
  bubble: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    maxWidth: '100%',
  },
  mine: { backgroundColor: colors.panelHigh, borderWidth: 1, borderColor: colors.line },
  nyx: { backgroundColor: colors.nyxTint, borderLeftWidth: 2, borderLeftColor: colors.nyx },
  failed: { backgroundColor: colors.panel, borderLeftColor: colors.lineStrong },
});
