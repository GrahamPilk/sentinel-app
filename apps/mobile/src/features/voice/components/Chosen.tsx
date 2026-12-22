import { View } from 'react-native';

import { colors, Icon } from '@/design-system';

/** The check on the row that's in use. */
export const Chosen = () => (
  <View accessibilityLabel="Selected">
    <Icon name="checkmark" size={16} color={colors.fg} />
  </View>
);
