import { createContext, useContext } from 'react';
import { StyleSheet } from 'react-native';

import { colors } from '../tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

/** Set by a sheet's route: how to close it. Screens inside show a Done checkmark when it's set. */
export const SheetContext = createContext<(() => void) | null>(null);

export function useSheetDone(): (() => void) | null {
  return useContext(SheetContext);
}

/** A sheet's "Done": one clean checkmark, no box or circle, with a full 44pt tap area. */
export function DoneCheck({ onPress, label = 'Done' }: { onPress: () => void; label?: string }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.tap}
    >
      <Icon name="checkmark" size={20} color={colors.fg} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
});
