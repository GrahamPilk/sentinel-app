import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors, spacing, Text } from '@/design-system';

import { MUSCLE_LABEL, recoveryState, type Muscle } from '../logic/recovery';

type Shape =
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number }
  | { kind: 'path'; d: string };

const CENTER = 60;
const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape => ({
  kind: 'ellipse',
  cx,
  cy,
  rx,
  ry,
});
/** The same ellipse on both sides of the body. */
const pair = (dx: number, cy: number, rx: number, ry: number) => [
  ellipse(CENTER - dx, cy, rx, ry),
  ellipse(CENTER + dx, cy, rx, ry),
];
const rect = (x: number, y: number, w: number, h: number, r = 2): Shape => ({
  kind: 'rect',
  x,
  y,
  w,
  h,
  r,
});

const FRONT: Partial<Record<Muscle, Shape[]>> = {
  neck: [rect(55, 29, 10, 8)],
  traps: pair(9, 39, 6, 3),
  shoulders: pair(22, 48, 9, 8),
  chest: pair(8.5, 53, 8.5, 9),
  biceps: pair(26, 70, 5.5, 11),
  forearms: pair(30, 96, 5, 13),
  abdominals: [0, 1, 2].flatMap((row) => [
    rect(53, 66 + row * 11.5, 6.5, 10),
    rect(60.5, 66 + row * 11.5, 6.5, 10),
  ]),
  abductors: pair(16, 108, 4.5, 8),
  adductors: pair(5, 124, 4, 12),
  quadriceps: pair(13, 136, 8, 22),
  calves: pair(13, 188, 5.5, 17),
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  neck: [rect(55, 29, 10, 6)],
  traps: [{ kind: 'path', d: 'M60 33 L45 45 L60 62 L75 45 Z' }],
  shoulders: pair(22, 48, 9, 8),
  triceps: pair(26, 70, 5.5, 11),
  forearms: pair(30, 96, 5, 13),
  lats: pair(12, 72, 7.5, 13),
  middle_back: [rect(54.5, 63, 11, 15)],
  lower_back: [rect(54.5, 81, 11, 15)],
  glutes: pair(8.5, 110, 8.5, 9),
  hamstrings: pair(12, 141, 7.5, 20),
  calves: pair(12, 185, 6.5, 16),
};

/** Hands, knees, feet: the body around the muscles, never coloured. */
const FRAME: Shape[] = [...pair(31, 115, 4, 5), ...pair(13, 163, 5, 4), ...pair(13, 214, 6, 4)];

/**
 * Front and back of a body, each muscle glowing nyx by how worked it is. Tap a muscle for its
 * number. No animation.
 */
export function BodyMap({ recovery }: { recovery: Record<Muscle, number> }) {
  const [picked, setPicked] = useState<Muscle | null>(null);
  const value = picked ? recovery[picked] : null;
  return (
    <View style={styles.wrap}>
      <View style={styles.readout}>
        {picked && value !== null ? (
          <Text variant="label" tone="secondary">
            {MUSCLE_LABEL[picked]} · {Math.round(value * 100)}% recovered · {recoveryState(value)}
          </Text>
        ) : (
          <Text variant="label" tone="faint">
            Tap a muscle
          </Text>
        )}
      </View>
      <View style={styles.figures}>
        <Figure
          label="Front"
          muscles={FRONT}
          recovery={recovery}
          picked={picked}
          onPick={setPicked}
        />
        <Figure
          label="Back"
          muscles={BACK}
          recovery={recovery}
          picked={picked}
          onPick={setPicked}
        />
      </View>
      <View style={styles.legend}>
        <Text variant="label" tone="faint">
          Fresh
        </Text>
        {[0, 0.25, 0.5, 0.75, 1].map((spent) => (
          <View key={spent} style={[styles.swatch, { opacity: 0.15 + spent * 0.85 }]} />
        ))}
        <Text variant="label" tone="faint">
          Spent
        </Text>
      </View>
    </View>
  );
}

type FigureProps = {
  label: string;
  muscles: Partial<Record<Muscle, Shape[]>>;
  recovery: Record<Muscle, number>;
  picked: Muscle | null;
  onPick: (m: Muscle) => void;
};

function Figure({ label, muscles, recovery, picked, onPick }: FigureProps) {
  return (
    <View style={styles.figure}>
      <Svg width="100%" height="100%" viewBox="0 0 120 232">
        <Circle cx={CENTER} cy={17} r={11} fill={colors.panelHigh} stroke={colors.line} />
        {FRAME.map((shape, i) => (
          <ShapeView key={i} shape={shape} fill={colors.panelHigh} stroke={colors.line} />
        ))}
        {(Object.entries(muscles) as [Muscle, Shape[]][]).map(([muscle, shapes]) => {
          const spent = 1 - recovery[muscle];
          const selected = picked === muscle;
          return (
            <G key={muscle} onPress={() => onPick(muscle)}>
              {shapes.map((shape, i) => (
                <G key={i}>
                  <ShapeView
                    shape={shape}
                    fill={colors.panelHigh}
                    stroke={selected ? colors.fg : colors.lineStrong}
                  />
                  {spent > 0.03 ? (
                    <ShapeView shape={shape} fill={colors.nyx} opacity={0.15 + spent * 0.85} />
                  ) : null}
                </G>
              ))}
            </G>
          );
        })}
      </Svg>
      <Text variant="label" tone="faint" style={styles.caption}>
        {label}
      </Text>
    </View>
  );
}

function ShapeView({
  shape,
  fill,
  stroke,
  opacity,
}: {
  shape: Shape;
  fill: string;
  stroke?: string;
  opacity?: number;
}) {
  const common = { fill, stroke, strokeWidth: stroke ? 0.8 : 0, opacity };
  if (shape.kind === 'ellipse')
    return <Ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...common} />;
  if (shape.kind === 'rect')
    return (
      <Rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r} {...common} />
    );
  return <Path d={shape.d} {...common} />;
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  readout: { alignItems: 'center', minHeight: 16 },
  figures: { flexDirection: 'row', gap: spacing.md, height: 300 },
  figure: { flex: 1, alignItems: 'center' },
  caption: { marginTop: spacing.xs },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  swatch: { width: 18, height: 6, borderRadius: 3, backgroundColor: colors.nyx },
});
