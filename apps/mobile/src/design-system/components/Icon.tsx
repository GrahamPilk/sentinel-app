import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { colors } from '../tokens';

export type IconName = Extract<SymbolViewProps['name'], string>;

/** SF Symbols. Decorative unless wrapped in a labelled control. */
export function Icon({
  name,
  size = 22,
  color = colors.fg,
}: {
  name: IconName;
  size?: number;
  color?: ColorValue;
}) {
  return (
    <SymbolView
      name={name}
      size={size}
      weight="medium"
      tintColor={color}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
