import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing, Text } from '@/design-system';

import { UNDO_MS } from '../logic/undo';
import { useUndoStore } from '../store/undoStore';

/** Clears the floating dock (about 60pt plus its margin). */
const DOCK_CLEARANCE = 76;

/** A quiet bar above the dock after a delete: what went, and Undo. Fades, never bounces. */
export function UndoBar() {
  const pending = useUndoStore((s) => s.pending);
  const undo = useUndoStore((s) => s.undo);
  const dismiss = useUndoStore((s) => s.dismiss);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(dismiss, UNDO_MS);
    return () => clearTimeout(timer);
  }, [pending, dismiss]);

  if (!pending) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.layer, { bottom: insets.bottom + DOCK_CLEARANCE }]}
    >
      <Animated.View
        key={pending.key}
        entering={FadeIn.duration(140)}
        exiting={FadeOut.duration(120)}
        style={styles.bar}
        accessibilityLiveRegion="polite"
      >
        <Text variant="footnote" style={styles.label} numberOfLines={1}>
          {pending.label}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Undo"
          hitSlop={8}
          onPress={undo}
          style={styles.button}
        >
          <Text variant="footnote" tone="accent">
            Undo
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
    paddingLeft: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.panelHigh,
  },
  label: { flex: 1 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md },
});
