import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';

import { colors, spacing, Text } from '@/design-system';

import { MUSCLE_LABEL, MUSCLES, recoveryState, type Muscle } from '../logic/recovery';

/** Talos's muscle groups on the anatomy drawing (react-native-body-highlighter, MIT). */
const SLUGS: Record<Muscle, Slug[]> = {
  abdominals: ['abs', 'obliques'],
  abductors: ['gluteal'],
  adductors: ['adductors'],
  biceps: ['biceps'],
  calves: ['calves', 'tibialis'],
  chest: ['chest'],
  forearms: ['forearm'],
  glutes: ['gluteal'],
  hamstrings: ['hamstring'],
  lats: ['upper-back'],
  lower_back: ['lower-back'],
  middle_back: ['upper-back'],
  neck: ['neck'],
  quadriceps: ['quadriceps'],
  shoulders: ['deltoids'],
  traps: ['trapezius'],
  triceps: ['triceps'],
};

const BODY_W = 200;

/** nyx with an alpha channel: more worked, more opaque. */
const heat = (spent: number) =>
  `${colors.nyx}${Math.round((0.25 + spent * 0.75) * 255)
    .toString(16)
    .padStart(2, '0')}`;

/** Each drawn part takes the most worked muscle that maps to it. */
function partsFor(recovery: Record<Muscle, number>): ExtendedBodyPart[] {
  const worst = new Map<Slug, number>();
  for (const muscle of MUSCLES) {
    for (const slug of SLUGS[muscle]) {
      worst.set(slug, Math.min(worst.get(slug) ?? 1, recovery[muscle]));
    }
  }
  return [...worst.entries()]
    .filter(([, value]) => value < 0.97)
    .map(([slug, value]) => ({ slug, styles: { fill: heat(1 - value) } }));
}

function muscleFor(slug: Slug | undefined, recovery: Record<Muscle, number>): Muscle | null {
  if (!slug) return null;
  const matches = MUSCLES.filter((m) => SLUGS[m].includes(slug));
  return matches.sort((a, b) => recovery[a] - recovery[b])[0] ?? null;
}

/**
 * Front and back anatomy, each muscle glowing nyx by how worked it is. Tap one for its number.
 */
export function BodyMap({ recovery }: { recovery: Record<Muscle, number> }) {
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<Muscle | null>(null);
  const scale = width > 0 ? (width - spacing.md) / 2 / BODY_W : 0;
  const data = partsFor(recovery);
  const onPress = (part: ExtendedBodyPart) => setPicked(muscleFor(part.slug, recovery));
  const value = picked ? recovery[picked] : null;

  return (
    <View style={styles.wrap}>
      <View style={styles.readout}>
        {picked && value !== null ? (
          <Text variant="label" tone="secondary" numberOfLines={1}>
            {MUSCLE_LABEL[picked]} · {Math.round(value * 100)}% · {recoveryState(value)}
          </Text>
        ) : (
          <Text variant="label" tone="faint">
            Tap a muscle
          </Text>
        )}
      </View>
      <View
        style={styles.figures}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="image"
        accessibilityLabel="Muscle recovery, front and back"
      >
        {scale > 0 ? (
          <>
            {(['front', 'back'] as const).map((side) => (
              <Body
                key={side}
                data={data}
                side={side}
                scale={scale}
                border={colors.lineStrong}
                defaultFill={colors.panelHigh}
                onBodyPartPress={onPress}
              />
            ))}
          </>
        ) : null}
      </View>
      <View style={styles.legend}>
        <Text variant="label" tone="faint">
          Fresh
        </Text>
        {[0, 0.25, 0.5, 0.75, 1].map((spent) => (
          <View key={spent} style={[styles.swatch, { backgroundColor: heat(spent) }]} />
        ))}
        <Text variant="label" tone="faint">
          Spent
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  readout: { alignItems: 'center', minHeight: 16 },
  figures: { flexDirection: 'row', justifyContent: 'space-between', minHeight: 200 },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  swatch: { width: 18, height: 6, borderRadius: 2 },
});
