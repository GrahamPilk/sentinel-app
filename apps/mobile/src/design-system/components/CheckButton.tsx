import { StyleSheet } from 'react-native';

import { colors, radii } from '../tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

type CheckButtonProps = {
  /** What finishing means here, such as "Done editing Today". */
  label: string;
  onPress: () => void;
  size?: number;
  /**
   * Fill with nyx. Only where nothing else on screen is nyx (edit modes); sheets stay neutral
   * so their content keeps the view's one accent (sentinel-brand).
   */
  accent?: boolean;
};

/** A checkmark in a small square: the app's "Done". */
export function CheckButton({ label, onPress, size = 32, accent }: CheckButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={(44 - size) / 2 + 2}
      style={[styles.box, { width: size, height: size }, accent ? styles.accent : styles.plain]}
    >
      <Icon name="checkmark" size={size * 0.44} color={accent ? colors.onNyx : colors.fg} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, borderWidth: 1 },
  plain: { backgroundColor: colors.panelHigh, borderColor: colors.lineStrong },
  accent: { backgroundColor: colors.nyx, borderColor: colors.nyx },
});
