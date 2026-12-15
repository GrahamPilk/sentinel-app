import { useEffect, useMemo } from 'react';
import Animated, {
  useAnimatedProps,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Mask, Path, Polygon, Rect } from 'react-native-svg';

import { colors } from '@/design-system';

import {
  DOT_STEPS,
  LIMB,
  LINE_STEPS,
  LINE_WIDTH,
  planetFrame,
  ringCut,
  STILL_POSE,
} from '../logic/planet';
import type { OrbState } from './NyxOrb';
import type { PlanetFrame } from '../logic/planet';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** How fast the planet turns and the moon orbits, in radians a second, for each state. */
const SPEED: Record<OrbState, { spin: number; moon: number }> = {
  idle: { spin: 0.14, moon: 0.22 },
  listening: { spin: 0.35, moon: 0.5 },
  thinking: { spin: 1.7, moon: 2.4 },
  speaking: { spin: 0.6, moon: 0.9 },
};

type PlanetOrbProps = {
  size: number;
  state: OrbState;
  /** Mic level 0 to 1 while listening: the dots swell with your voice. */
  level?: SharedValue<number>;
};

/**
 * Nyx's talk mode: the Sentinel planet, turning. It drifts while she waits, leans in and swells
 * with your voice while she listens, spins up while she thinks, and sends rings out while she
 * speaks. Changes of speed ease in, so it never jumps. Holds the logo's still pose under Reduce
 * Motion.
 */
export function PlanetOrb({ size, state, level }: PlanetOrbProps) {
  const reduced = useReducedMotion();
  const spin = useSharedValue<number>(STILL_POSE.spin);
  const moon = useSharedValue<number>(STILL_POSE.moon);
  const ring = useSharedValue(0);
  const spinSpeed = useSharedValue(SPEED.idle.spin);
  const moonSpeed = useSharedValue(SPEED.idle.moon);
  const target = useSharedValue<OrbState>(state);
  const pulse = useSharedValue(0);
  const ripple = useSharedValue(0);
  const fallback = useSharedValue(0);
  const voice = level ?? fallback;

  useEffect(() => {
    target.set(state);
  }, [state, target]);

  const frame = useFrameCallback((info) => {
    const dt = Math.min(0.05, (info.timeSincePreviousFrame ?? 16) / 1000);
    const want = SPEED[target.get()];
    // Ease toward the new speed over about half a second.
    const ease = Math.min(1, dt * 3);
    spinSpeed.set(spinSpeed.get() + (want.spin - spinSpeed.get()) * ease);
    moonSpeed.set(moonSpeed.get() + (want.moon - moonSpeed.get()) * ease);
    spin.set(spin.get() + spinSpeed.get() * dt);
    moon.set(moon.get() + moonSpeed.get() * dt);
    ring.set(ring.get() + 0.05 * dt);
    const speaking = target.get() === 'speaking';
    const t = info.timeSinceFirstFrame / 1000;
    const beat = speaking ? 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 3.1) : 0;
    pulse.set(pulse.get() + (beat - pulse.get()) * Math.min(1, dt * 10));
    ripple.set(speaking || ripple.get() > 0 ? (ripple.get() + dt / 1.6) % 1 : 0);
  }, false);

  useEffect(() => {
    frame.setActive(!reduced);
    return () => frame.setActive(false);
  }, [reduced, frame]);

  const model = useDerivedValue(() => {
    const listening = target.get() === 'listening' ? voice.get() : 0;
    const energy = Math.min(1, Math.max(listening, pulse.get() * 0.8));
    return planetFrame(spin.get(), moon.get(), ring.get(), energy);
  });

  const cut = useMemo(() => ringCut(), []);

  const haloProps = useAnimatedProps(() => ({ d: model.get().halos || 'M0 0' }));
  const backLineProps = useAnimatedProps(() => ({ d: model.get().backLines || 'M0 0' }));
  const backDotProps = useAnimatedProps(() => ({ d: model.get().backDots || 'M0 0' }));
  const ringFrontProps = useAnimatedProps(() => ({ d: model.get().ringFront || 'M0 0' }));
  const ringBackProps = useAnimatedProps(() => ({ d: model.get().ringBack || 'M0 0' }));
  const moonBack = useAnimatedProps(() => {
    const m = model.get().moon;
    return { cx: m[0], cy: m[1], r: m[2], opacity: m[3] === 0 ? m[4] : 0 };
  });
  const moonFront = useAnimatedProps(() => {
    const m = model.get().moon;
    return { cx: m[0], cy: m[1], r: m[2], opacity: m[3] === 1 ? 1 : 0 };
  });
  const rippleA = useAnimatedProps(() => {
    const p = ripple.get();
    return { r: LIMB + p * 0.85, strokeOpacity: ripple.get() === 0 ? 0 : 0.35 * (1 - p) };
  });
  const rippleB = useAnimatedProps(() => {
    const p = (ripple.get() + 0.5) % 1;
    return { r: LIMB + p * 0.85, strokeOpacity: ripple.get() === 0 ? 0 : 0.35 * (1 - p) };
  });

  return (
    <Svg
      width={size}
      height={size}
      viewBox="-2 -2 4 4"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Nyx, ${state === 'idle' ? 'ready' : state}`}
    >
      <Defs>
        <Mask id="nyx-planet-cut" maskUnits="userSpaceOnUse" x="-2" y="-2" width="4" height="4">
          <Rect x="-2" y="-2" width="4" height="4" fill={colors.onNyx} />
          <Polygon points={cut} fill={colors.bg} />
        </Mask>
      </Defs>
      <AnimatedCircle animatedProps={rippleA} fill="none" stroke={colors.fg} strokeWidth={0.008} />
      <AnimatedCircle animatedProps={rippleB} fill="none" stroke={colors.fg} strokeWidth={0.008} />
      <AnimatedCircle animatedProps={moonBack} fill={colors.nyx} />
      <AnimatedPath animatedProps={ringBackProps} fill={colors.fg} fillOpacity={0.45} />
      <G mask="url(#nyx-planet-cut)">
        <AnimatedPath
          animatedProps={backLineProps}
          fill="none"
          stroke={colors.fg}
          strokeOpacity={0.06}
          strokeWidth={LINE_WIDTH}
        />
        <AnimatedPath animatedProps={backDotProps} fill={colors.fg} fillOpacity={0.12} />
        <Circle
          r={LIMB}
          fill="none"
          stroke={colors.fg}
          strokeOpacity={0.09}
          strokeWidth={LINE_WIDTH}
        />
        {LINE_STEPS.map((opacity, i) => (
          <StepPath key={`l${opacity}`} model={model} layer="lines" index={i} opacity={opacity} />
        ))}
        <AnimatedPath animatedProps={haloProps} fill={colors.fg} fillOpacity={0.16} />
        {DOT_STEPS.map((opacity, i) => (
          <StepPath key={`d${opacity}`} model={model} layer="dots" index={i} opacity={opacity} />
        ))}
      </G>
      <AnimatedPath animatedProps={ringFrontProps} fill={colors.fg} fillOpacity={0.95} />
      <AnimatedCircle animatedProps={moonFront} fill={colors.nyx} />
    </Svg>
  );
}

type StepPathProps = {
  model: SharedValue<PlanetFrame>;
  layer: 'lines' | 'dots';
  index: number;
  opacity: number;
};

/** One opacity step of the planet's front lines or dots. */
function StepPath({ model, layer, index, opacity }: StepPathProps) {
  const props = useAnimatedProps(() => ({ d: model.get()[layer][index] || 'M0 0' }));
  return layer === 'lines' ? (
    <AnimatedPath
      animatedProps={props}
      fill="none"
      stroke={colors.fg}
      strokeOpacity={opacity}
      strokeWidth={LINE_WIDTH}
      strokeLinecap="round"
    />
  ) : (
    <AnimatedPath animatedProps={props} fill={colors.fg} fillOpacity={opacity} />
  );
}
