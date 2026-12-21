import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '../tokens';

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** How far it shrinks while held. */
  scaleTo?: number;
  /** Style for the outer touch area, such as flex: 1 when it must fill its parent. */
  containerStyle?: StyleProp<ViewStyle>;
};

/** A press that gives a small, quick squeeze instead of an opacity flash. */
export function PressableScale({
  children,
  style,
  scaleTo = 0.97,
  containerStyle,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      {...rest}
      style={containerStyle}
      onPressIn={(e) => {
        scale.set(withTiming(scaleTo, { duration: motion.fast }));
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withTiming(1, { duration: motion.base }));
        rest.onPressOut?.(e);
      }}
    >
      <Animated.View style={[animated, style]}>{children}</Animated.View>
    </Pressable>
  );
}
