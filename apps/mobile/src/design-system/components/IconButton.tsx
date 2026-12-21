import { StyleSheet } from 'react-native';

import { colors, radii } from '../tokens';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Filled with the nyx accent. Use for at most one button per screen. */
  accent?: boolean;
  size?: number;
};

export function IconButton({ icon, label, onPress, accent, size = 36 }: IconButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={[styles.button, { width: size, height: size }, accent ? styles.accent : styles.plain]}
    >
      <Icon name={icon} size={size * 0.48} color={accent ? colors.onNyx : colors.fg} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
  },
  plain: { backgroundColor: colors.panel, borderColor: colors.line },
  accent: { backgroundColor: colors.nyx, borderColor: colors.nyx },
});
