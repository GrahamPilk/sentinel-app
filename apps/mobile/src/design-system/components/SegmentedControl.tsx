import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type Segment<T extends string> = { value: T; label: string; icon?: IconName };

type SegmentedControlProps<T extends string> = {
  segments: readonly Segment<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Icons only, for tight spots like a header. Labels still go to VoiceOver. */
  compact?: boolean;
  /**
   * Each segment is an action, not a choice: nothing shows as selected (HIG segmented controls:
   * don't mix actions and selection state in one control).
   */
  actions?: boolean;
};

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  compact,
  actions,
}: SegmentedControlProps<T>) {
  return (
    <View style={styles.track} accessibilityRole={actions ? undefined : 'tablist'}>
      {segments.map((segment) => {
        const selected = !actions && segment.value === value;
        return (
          <PressableScale
            key={segment.value}
            accessibilityRole={actions ? 'button' : 'tab'}
            accessibilityLabel={segment.label}
            accessibilityState={actions ? undefined : { selected }}
            // 30pt tall; the slop brings the touch area to Apple's 44pt minimum.
            hitSlop={{ top: 7, bottom: 7 }}
            onPress={() => onChange(segment.value)}
            style={[styles.segment, compact && styles.compact, selected && styles.selected]}
          >
            {segment.icon ? (
              <Icon
                name={segment.icon}
                size={15}
                color={selected || actions ? colors.fg : colors.muted}
              />
            ) : null}
            {compact ? null : (
              <Text variant="footnote" tone={selected ? 'primary' : 'secondary'}>
                {segment.label}
              </Text>
            )}
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 2,
    gap: 2,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    height: 30,
    borderRadius: radii.sm,
  },
  compact: { paddingHorizontal: spacing.sm + 2 },
  selected: { backgroundColor: colors.panelHigh, borderWidth: 1, borderColor: colors.lineStrong },
});
