import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { colors } from '@/design-system';

import { PlanetOrb } from './PlanetOrb';

/* The Sentinel mark in its dark colours (sentinel-core brand/logo), so Nyx reads as the logo inverted. */
const markIcon = require('../../../../assets/nyx-mark.png');
const markSmall = require('../../../../assets/nyx-mark-small.png');

/** At this size and up, Nyx is the full turning planet rather than the badge. */
const PLANET_FROM = 120;

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

type NyxOrbProps = {
  size: number;
  state?: OrbState;
  /** Mic level from 0 to 1 while listening; the halo swells with your voice. */
  level?: SharedValue<number>;
};

/**
 * Nyx's face on the phone. Small, she is the Sentinel logo inverted: the dark planet on a light
 * disc. It breathes when idle, swells with your voice, spins a dashed ring while thinking and
 * pulses while she talks. Big (talk mode), she becomes the live turning planet. Everything holds
 * still under Reduce Motion.
 */
export function NyxOrb({ size, state = 'idle', level }: NyxOrbProps) {
  if (size >= PLANET_FROM) return <PlanetOrb size={size} state={state} level={level} />;
  return <NyxBadge size={size} state={state} level={level} />;
}

function NyxBadge({ size, state = 'idle', level }: NyxOrbProps) {
  const reduced = useReducedMotion();
  const breath = useSharedValue(0);
  const spin = useSharedValue(0);
  const pulse = useSharedValue(0);
  const fallbackLevel = useSharedValue(0);
  const voice = level ?? fallbackLevel;

  useEffect(() => {
    if (reduced) return;
    breath.set(
      withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(breath);
  }, [reduced, breath]);

  useEffect(() => {
    cancelAnimation(spin);
    cancelAnimation(pulse);
    if (reduced) return;
    if (state === 'thinking') {
      spin.set(0);
      spin.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.linear }), -1));
    }
    if (state === 'speaking') {
      pulse.set(
        withRepeat(
          withSequence(withTiming(1, { duration: 260 }), withTiming(0.35, { duration: 320 })),
          -1,
          true,
        ),
      );
    } else {
      pulse.set(withTiming(0, { duration: 200 }));
    }
  }, [state, reduced, spin, pulse]);

  const halo = useAnimatedStyle(() => {
    const listening = state === 'listening' ? voice.value : 0;
    const swell = 0.04 * breath.value + 0.22 * listening + 0.12 * pulse.value;
    return {
      opacity: 0.18 + 0.25 * breath.value + 0.45 * Math.max(listening, pulse.value),
      transform: [{ scale: 1.08 + swell }],
    };
  });

  const ring = useAnimatedStyle(() => ({
    opacity: state === 'thinking' ? 1 : 0,
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  const core = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.015 * breath.value + 0.03 * pulse.value }],
  }));

  const mark = size * 0.78;
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Nyx, ${state === 'idle' ? 'ready' : state}`}
    >
      <Animated.View
        style={[styles.fill, { borderRadius: size / 2, backgroundColor: colors.nyxTint }, halo]}
      />
      <Animated.View
        style={[styles.fill, styles.ring, { borderRadius: size / 2, margin: -size * 0.06 }, ring]}
      />
      <Animated.View style={[styles.fill, styles.core, { borderRadius: size / 2 }, core]}>
        <Image
          source={mark < 40 ? markSmall : markIcon}
          style={{ width: mark, height: mark / 1.6 }}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ring: { borderWidth: 1.5, borderColor: colors.nyx, borderStyle: 'dashed' },
  core: { backgroundColor: colors.fg },
});
