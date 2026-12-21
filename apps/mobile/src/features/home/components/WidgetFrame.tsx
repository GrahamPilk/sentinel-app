import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, Icon, PressableScale, radii, spacing, Text, type IconName } from '@/design-system';

import type { WidgetSize } from '../logic/widgets';

type WidgetFrameProps = {
  title: string;
  icon: IconName;
  size: WidgetSize;
  editing: boolean;
  dragging: boolean;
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

const SIZE_LABEL: Record<WidgetSize, string> = {
  strip: 'Strip',
  small: 'Small',
  wide: 'Wide',
  large: 'Large',
};

/**
 * The shell every Today widget sits in. Tap to open it full screen; hold to start editing.
 * Edit mode is calm on purpose: nothing wobbles. The card gets a dashed edge, its content dims,
 * and two quiet controls appear inside it: remove top right, size bottom right.
 */
export function WidgetFrame({
  title,
  icon,
  size,
  editing,
  dragging,
  meta,
  accent,
  canResize,
  onOpen,
  onLongPress,
  onRemove,
  onResize,
  children,
}: WidgetFrameProps) {
  const strip = size === 'strip';
  return (
    <View style={styles.fill}>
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
          strip && styles.strip,
          accent && styles.accent,
          editing && styles.editing,
          dragging && styles.dragging,
        ]}
      >
        {strip ? null : (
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
        )}
        <View
          style={[styles.body, editing && !dragging && styles.dimmed]}
          pointerEvents={editing ? 'none' : 'auto'}
        >
          {children}
        </View>
      </PressableScale>
      {editing && !dragging ? (
        <>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Remove ${title}`}
            onPress={onRemove}
            hitSlop={10}
            style={[styles.control, styles.remove]}
          >
            <Icon name="xmark" size={11} color={colors.bg} />
          </PressableScale>
          {canResize ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Resize ${title}, now ${SIZE_LABEL[size]}`}
              onPress={onResize}
              hitSlop={10}
              style={[styles.control, styles.resize]}
            >
              <Icon name="arrow.up.left.and.arrow.down.right" size={9} color={colors.muted} />
              <Text variant="caption" tone="secondary">
                {SIZE_LABEL[size]}
              </Text>
            </PressableScale>
          ) : null}
        </>
      ) : null}
    </View>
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
  strip: { paddingVertical: spacing.sm, justifyContent: 'center' },
  accent: { borderLeftWidth: 2, borderLeftColor: colors.nyx },
  editing: { borderStyle: 'dashed', borderColor: colors.lineStrong, backgroundColor: colors.bg },
  dragging: {
    borderStyle: 'solid',
    borderColor: colors.lineStrong,
    backgroundColor: colors.panelHigh,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  title: { flex: 1 },
  body: { flex: 1 },
  dimmed: { opacity: 0.35 },
  control: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    height: 24,
    minWidth: 24,
    borderRadius: radii.md,
    backgroundColor: colors.panelHigh,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    zIndex: 2,
  },
  // Solid and light, so it reads at a glance over the dimmed widget and its neighbours.
  remove: {
    top: spacing.sm,
    right: spacing.sm,
    height: 28,
    minWidth: 28,
    backgroundColor: colors.fg,
    borderColor: colors.fg,
  },
  resize: { bottom: spacing.sm, right: spacing.sm, paddingHorizontal: spacing.sm },
});
