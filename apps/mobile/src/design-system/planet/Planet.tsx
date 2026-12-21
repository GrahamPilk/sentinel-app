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

import { colors } from '../tokens';

import {
  DOT_STEPS,
  LIMB,
  LINE_STEPS,
  LINE_WIDTH,
  facingSpin,
  planetFrame,
  ringCut,
  STILL_POSE,
} from './planetMath';
import type { PlanetFrame } from './planetMath';

/** What the planet is doing: Nyx's states drive it in talk mode. */
export type PlanetMotion = 'idle' | 'listening' | 'thinking' | 'speaking';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** How fast the planet turns and the moon orbits, in radians a second, for each state. */
const SPEED: Record<PlanetMotion, { spin: number; moon: number }> = {
  idle: { spin: 0.14, moon: 0.22 },
  listening: { spin: 0.35, moon: 0.5 },
  thinking: { spin: 1.7, moon: 2.4 },
  speaking: { spin: 0.6, moon: 0.9 },
};

type PlanetProps = {
  size: number;
  state?: PlanetMotion;
  /** Mic level 0 to 1 while listening: the dots swell with your voice. */
  level?: SharedValue<number>;
  /** Points to light up in mint: the day's constellation (see constellation()). */
  lit?: readonly number[];
  /** Read out to screen readers; defaults to Nyx's state. */
  label?: string;
  /** Keep these points facing you: the planet sways around them instead of turning away. */
  hold?: readonly number[];
};

/**
 * The Sentinel planet, live: Nyx's talk mode, the day's constellation and the loading spinner. It drifts while she waits, leans in and swells
 * with your voice while she listens, spins up while she thinks, and sends rings out while she
 * speaks. Changes of speed ease in, so it never jumps. Holds the logo's still pose under Reduce
 * Motion.
 */
export function Planet({ size, state = 'idle', level, lit, label, hold }: PlanetProps) {
  const reduced = useReducedMotion();
  const facing = hold && hold.length > 0 ? facingSpin(hold) : null;
  const spin = useSharedValue<number>(facing ?? STILL_POSE.spin);
  const anchor = useSharedValue<number | null>(facing);
  const moon = useSharedValue<number>(STILL_POSE.moon);
  const ring = useSharedValue(0);
  const spinSpeed = useSharedValue(SPEED.idle.spin);
  const moonSpeed = useSharedValue(SPEED.idle.moon);
  const target = useSharedValue<PlanetMotion>(state);
  const pulse = useSharedValue(0);
  const ripple = useSharedValue(0);
  const fallback = useSharedValue(0);
  const voice = level ?? fallback;

  const litPoints = useSharedValue<readonly number[]>(lit ?? []);

  useEffect(() => {
    target.set(state);
  }, [state, target]);

  useEffect(() => {
    litPoints.set(lit ?? []);
  }, [lit, litPoints]);

  useEffect(() => {
    anchor.set(facing);
  }, [facing, anchor]);

  const frame = useFrameCallback((info) => {
    const dt = Math.min(0.05, (info.timeSincePreviousFrame ?? 16) / 1000);
    const want = SPEED[target.get()];
    // Ease toward the new speed over about half a second.
    const ease = Math.min(1, dt * 3);
    spinSpeed.set(spinSpeed.get() + (want.spin - spinSpeed.get()) * ease);
    moonSpeed.set(moonSpeed.get() + (want.moon - moonSpeed.get()) * ease);
    const held = anchor.get();
    if (held === null) spin.set(spin.get() + spinSpeed.get() * dt);
    else spin.set(held + 0.55 * Math.sin((info.timeSinceFirstFrame / 1000) * 0.3));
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
    return planetFrame(spin.get(), moon.get(), ring.get(), energy, litPoints.get());
  });

  const cut = useMemo(() => ringCut(), []);

  const haloProps = useAnimatedProps(() => ({ d: model.get().halos || 'M0 0' }));
  const backLineProps = useAnimatedProps(() => ({ d: model.get().backLines || 'M0 0' }));
  const backDotProps = useAnimatedProps(() => ({ d: model.get().backDots || 'M0 0' }));
  const ringFrontProps = useAnimatedProps(() => ({ d: model.get().ringFront || 'M0 0' }));
  const litLineProps = useAnimatedProps(() => ({ d: model.get().litLines || 'M0 0' }));
  const litDotProps = useAnimatedProps(() => ({ d: model.get().litDots || 'M0 0' }));
  const litHaloProps = useAnimatedProps(() => ({ d: model.get().litHalos || 'M0 0' }));
  const litBackProps = useAnimatedProps(() => ({ d: model.get().litBack || 'M0 0' }));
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
      accessibilityLabel={label ?? `Nyx, ${state === 'idle' ? 'ready' : state}`}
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
        <AnimatedPath animatedProps={litBackProps} fill={colors.nyxMint} fillOpacity={0.35} />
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
        <AnimatedPath
          animatedProps={litLineProps}
          fill="none"
          stroke={colors.nyxMint}
          strokeOpacity={0.85}
          strokeWidth={LINE_WIDTH * 2.2}
          strokeLinecap="round"
        />
        <AnimatedPath animatedProps={litHaloProps} fill={colors.nyxMint} fillOpacity={0.18} />
        <AnimatedPath animatedProps={litDotProps} fill={colors.nyxMint} />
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

/** The planet spinning fast: the app's loading indicator. */
export function PlanetSpinner({ size = 56, label = 'Loading' }: { size?: number; label?: string }) {
  return <Planet size={size} state="thinking" label={label} />;
}
