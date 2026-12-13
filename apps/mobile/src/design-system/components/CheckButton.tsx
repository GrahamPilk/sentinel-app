import { StyleSheet } from 'react-native';

import { colors } from '../tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

type CheckButtonProps = {
  /** What finishing means here, such as "Done editing Today". */
  label: string;
  onPress: () => void;
  size?: number;
};

/** A round checkmark bubble: the app's "Done". Filled with the nyx accent. */
export function CheckButton({ label, onPress, size = 32 }: CheckButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={(44 - size) / 2 + 2}
      style={[styles.bubble, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Icon name="checkmark" size={size * 0.44} color={colors.onNyx} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  bubble: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.nyx },
});
