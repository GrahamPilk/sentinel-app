import { Switch } from 'react-native';

import { colors } from '../tokens';

type ToggleProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function Toggle({ value, onValueChange, label, disabled }: ToggleProps) {
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      disabled={disabled}
      onValueChange={onValueChange}
      trackColor={{ false: colors.line, true: colors.nyx }}
      thumbColor={colors.fg}
      ios_backgroundColor={colors.line}
    />
  );
}
