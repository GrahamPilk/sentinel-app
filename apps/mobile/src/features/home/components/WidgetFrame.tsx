import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import {
  colors,
  Icon,
  PressableScale,
  radii,
  spacing,
  Text,
  useJiggle,
  type IconName,
} from '@/design-system';

type WidgetFrameProps = {
  title: string;
  icon: IconName;
  editing: boolean;
  dragging: boolean;
  seed: number;
  /** Shown top right when not editing, such as "in 20m". */
  meta?: string;
  /** Nyx's widget gets her accent edge; everything else stays neutral. */
  accent?: boolean;
  canResize: boolean;
  onOpen: () => void;
  onLongPress: () => void;
  onRemove: () => void;
  onResize: () => void;
  children: ReactNode;
};

/**
 * The shell every Today widget sits in. Tap to open it full screen; hold to start editing. In
 * edit mode it jiggles, shows a remove button top left and a resize button bottom right.
 */
export function WidgetFrame({
  title,
  icon,
  editing,
  dragging,
  seed,
  meta,
  accent,
  canResize,
  onOpen,
  onLongPress,
  onRemove,
  onResize,
  children,
}: WidgetFrameProps) {
  const jiggle = useJiggle(editing && !dragging, seed);
  return (
    // Entering and jiggle live on separate views: both animate transform.
    <Animated.View entering={ZoomIn.springify().damping(18)} style={styles.fill}>
      <Animated.View style={[styles.fill, jiggle]}>
        <PressableScale
          containerStyle={styles.fill}
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityHint={
            editing ? 'Hold and drag to move' : 'Opens full screen. Hold to edit Today.'
          }
          onPress={editing ? undefined : onOpen}
          onLongPress={onLongPress}
          delayLongPress={380}
          scaleTo={editing ? 1 : 0.98}
          style={[
            styles.card,
            accent && styles.accent,
            editing && styles.editing,
            dragging && styles.dragging,
          ]}
        >
          <View style={styles.header}>
            <Icon name={icon} size={13} color={accent ? colors.nyx : colors.muted} />
            <Text
              variant="label"
              tone={accent ? 'accent' : 'secondary'}
              style={styles.title}
              numberOfLines={1}
            >
              {title}
            </Text>
            {meta && !editing ? (
              <Text variant="label" tone="faint" numberOfLines={1}>
                {meta}
              </Text>
            ) : null}
          </View>
          <View style={styles.body} pointerEvents={editing ? 'none' : 'auto'}>
            {children}
          </View>
        </PressableScale>
        {editing ? (
          <>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Remove ${title}`}
              onPress={onRemove}
              hitSlop={11}
              style={[styles.badge, styles.remove]}
            >
              <View style={styles.minus} />
            </PressableScale>
            {canResize ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`Resize ${title}`}
                onPress={onResize}
                hitSlop={11}
                style={[styles.badge, styles.resize]}
              >
                <Icon name="arrow.up.left.and.arrow.down.right" size={10} color={colors.fg} />
              </PressableScale>
            ) : null}
          </>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: {
    flex: 1,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  accent: { borderLeftWidth: 2, borderLeftColor: colors.nyx },
  editing: { borderColor: colors.lineStrong },
  dragging: { backgroundColor: colors.panelHigh },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  title: { flex: 1 },
  body: { flex: 1 },
  badge: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panelHigh,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  remove: { top: -7, left: -7 },
  resize: { bottom: -7, right: -7 },
  minus: { width: 9, height: 1.5, backgroundColor: colors.fg },
});
