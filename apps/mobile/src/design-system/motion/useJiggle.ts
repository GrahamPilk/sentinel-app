import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/**
 * The home-screen wiggle for edit mode. Each item starts at a slightly different phase so the
 * grid doesn't move in lockstep. Off under Reduce Motion.
 */
export function useJiggle(active: boolean, seed = 0) {
  const reduce = useReducedMotion();
  const angle = useSharedValue(0);

  useEffect(() => {
    if (!active || reduce) {
      cancelAnimation(angle);
      angle.set(withTiming(0, { duration: 120 }));
      return;
    }
    const amplitude = 1.4;
    const duration = 120 + (seed % 3) * 14;
    angle.set((seed % 2 ? -1 : 1) * amplitude);
    angle.set(
      withRepeat(
        withSequence(
          withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.quad) }),
          withTiming(amplitude, { duration, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(angle);
  }, [active, reduce, seed, angle]);

  return useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.value}deg` }] }));
}
