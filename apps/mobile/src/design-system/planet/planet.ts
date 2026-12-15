import { PLANET_EDGES, PLANET_LAND, PLANET_POINTS } from './planetNet';

/*
 * The Sentinel planet, live. Same geometry and camera as sentinel-core brand/logo/tools/planet.js
 * (tilt 25°, roll 19°, camera at 9 radii, light from the upper left), but turned every frame.
 * planetFrame runs as a worklet on the UI thread and returns SVG path strings grouped by
 * opacity, so the whole planet is a dozen <Path>s instead of hundreds of elements.
 * Units: the planet's radius is 1; x right, y down.
 */

const CAMERA = 9;
export const LIMB = CAMERA / Math.sqrt(CAMERA * CAMERA - 1);
export const RING_RADIUS = 1.7;
const RING_POINTS = 110;
const TILT = (25 * Math.PI) / 180;
const ROLL = (19 * Math.PI) / 180;
const CA = Math.cos(TILT);
const SA = Math.sin(TILT);
const CZ = Math.cos(ROLL);
const SZ = Math.sin(ROLL);
const LIGHT = [-0.4208, -0.6211, 0.6612] as const;

/** Dot radius, line width, line strength and far-side strength, tuned for 200 to 400px. */
const DOT = 0.028;
export const LINE_WIDTH = 0.011;
const LINE = 0.5;
const XRAY = 0.22;
const MOON = 0.09;

/** Opacity steps for the planet's front lines and dots; the far side gets one step each. */
export const LINE_STEPS = [0.12, 0.22, 0.34, 0.5] as const;
export const DOT_STEPS = [0.35, 0.6, 0.8, 1] as const;

export const STILL_POSE = { spin: 3.4, moon: 0.4 } as const;

export type PlanetFrame = {
  lines: string[];
  dots: string[];
  halos: string;
  backLines: string;
  backDots: string;
  ringFront: string;
  ringBack: string;
  /** The day's constellation: lit points, the lines between them, and their glow. */
  litDots: string;
  litLines: string;
  litHalos: string;
  /** Lit points on the far side, shown faintly through the planet. */
  litBack: string;
  /** x, y, radius, 1 in front of the planet or 0 behind, opacity. */
  moon: [number, number, number, number, number];
};

function project(x: number, y: number, z: number, spin: number): [number, number, number, number] {
  'worklet';
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  const x1 = x * c + z * s;
  const z1 = -x * s + z * c;
  const y2 = y * CA - z1 * SA;
  const z2 = y * SA + z1 * CA;
  const x3 = x1 * CZ - y2 * SZ;
  const y3 = x1 * SZ + y2 * CZ;
  const k = CAMERA / (CAMERA - z2);
  return [x3 * k, -y3 * k, z2, k];
}

function n3(v: number): string {
  'worklet';
  return (Math.round(v * 1000) / 1000).toString();
}

function dot(x: number, y: number, r: number): string {
  'worklet';
  return `M${n3(x - r)} ${n3(y)}a${n3(r)} ${n3(r)} 0 1 0 ${n3(2 * r)} 0a${n3(r)} ${n3(r)} 0 1 0 ${n3(-2 * r)} 0`;
}

function step(value: number, steps: readonly number[]): number {
  'worklet';
  let best = 0;
  for (let i = 1; i < steps.length; i++) {
    if (Math.abs(steps[i]! - value) < Math.abs(steps[best]! - value)) best = i;
  }
  return best;
}

function pick(i: number): number {
  'worklet';
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * One frame of the planet. `spin` turns it, `moonAngle` moves the moon round its orbit,
 * `ringShift` slides the ring's dots along it, and `energy` (0 to 1) swells the dots and
 * brightens the lines, for when Nyx hears you or speaks.
 */
export function planetFrame(
  spin: number,
  moonAngle: number,
  ringShift: number,
  energy: number,
  lit: readonly number[] = [],
): PlanetFrame {
  'worklet';
  const isLit: boolean[] = new Array(PLANET_POINTS.length).fill(false);
  for (let i = 0; i < lit.length; i++) isLit[lit[i]!] = true;
  const count = PLANET_POINTS.length;
  const px: number[] = new Array(count);
  const py: number[] = new Array(count);
  const pz: number[] = new Array(count);
  const pk: number[] = new Array(count);
  const po: number[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const p = PLANET_POINTS[i]!;
    const q = project(p[0], p[1], p[2], spin);
    const z = q[2];
    const lit = Math.max(0, (q[0] / q[3]) * LIGHT[0] + (q[1] / q[3]) * LIGHT[1] + z * LIGHT[2]);
    const far = XRAY * (0.45 + 0.55 * (1 + Math.min(z, 0)));
    const near = 0.3 + 0.7 * lit;
    const t = Math.max(0, Math.min(1, (z + 0.06) / 0.46));
    px[i] = q[0];
    py[i] = q[1];
    pz[i] = z;
    pk[i] = q[3];
    po[i] = (far + (near - far) * t) * (0.68 + 0.32 * PLANET_LAND[i]!);
  }

  const lines = LINE_STEPS.map(() => '');
  let backLines = '';
  let litLines = '';
  const boost = 1 + 0.7 * energy;
  for (let e = 0; e < PLANET_EDGES.length; e++) {
    const edge = PLANET_EDGES[e]!;
    const i = edge[0];
    const j = edge[1];
    const o = LINE * Math.min(po[i]!, po[j]!) * 1.15 * boost;
    if (o < 0.012) continue;
    const seg = `M${n3(px[i]!)} ${n3(py[i]!)}L${n3(px[j]!)} ${n3(py[j]!)}`;
    if (isLit[i] && isLit[j] && (pz[i]! + pz[j]!) / 2 >= -0.06) litLines += seg;
    else if ((pz[i]! + pz[j]!) / 2 >= -0.06) lines[step(o, LINE_STEPS)] += seg;
    else backLines += seg;
  }

  const dots = DOT_STEPS.map(() => '');
  let backDots = '';
  let halos = '';
  let litDots = '';
  let litHalos = '';
  let litBack = '';
  const swell = 1 + 0.55 * energy;
  for (let i = 0; i < count; i++) {
    const o = po[i]!;
    if (o < 0.02) continue;
    const z = pz[i]!;
    const front = z >= -0.06;
    const land = PLANET_LAND[i]!;
    const r =
      DOT * pk[i]! * (0.75 + 0.25 * Math.max(0, z)) * (0.8 + 0.35 * land) * (front ? swell : 0.8);
    if (!front) {
      if (isLit[i]) litBack += dot(px[i]!, py[i]!, r * 1.2);
      else backDots += dot(px[i]!, py[i]!, r);
      continue;
    }
    if (isLit[i]) {
      litDots += dot(px[i]!, py[i]!, r * 1.35);
      litHalos += dot(px[i]!, py[i]!, r * 3.4);
      continue;
    }
    dots[step(Math.min(1, o * boost), DOT_STEPS)] += dot(px[i]!, py[i]!, r);
    if (z > 0.25 && pick(i) < 0.12 * (0.4 + 1.3 * land)) halos += dot(px[i]!, py[i]!, r * 2.8);
  }

  let ringFront = '';
  let ringBack = '';
  for (let i = 0; i < RING_POINTS; i++) {
    const a = (Math.PI * 2 * i) / RING_POINTS + ringShift;
    const q = project(Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS, 0);
    const front = q[2] >= 0;
    if (!front && Math.hypot(q[0], q[1]) < LIMB + 0.02) continue;
    const d = dot(q[0], q[1], 0.017 * q[3]);
    if (front) ringFront += d;
    else ringBack += d;
  }

  const m = project(Math.cos(moonAngle) * RING_RADIUS, 0, Math.sin(moonAngle) * RING_RADIUS, 0);
  const behind = m[2] < 0 && Math.hypot(m[0], m[1]) < LIMB + MOON * 0.6;
  const moon: PlanetFrame['moon'] = [m[0], m[1], MOON * m[3], m[2] >= 0 ? 1 : 0, behind ? 0 : 1];

  return {
    lines,
    dots,
    halos,
    backLines,
    backDots,
    ringFront,
    ringBack,
    litDots,
    litLines,
    litHalos,
    litBack,
    moon,
  };
}

/** Where the ring passes in front, the planet is cut away so the ring reads cleanly. */
export function ringCut(): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (Math.PI * i) / 48;
    const o = project(Math.cos(t) * (RING_RADIUS + 0.12), 0, Math.sin(t) * (RING_RADIUS + 0.12), 0);
    const n = project(Math.cos(t) * (RING_RADIUS - 0.12), 0, Math.sin(t) * (RING_RADIUS - 0.12), 0);
    outer.push(`${n3(o[0])},${n3(o[1])}`);
    inner.unshift(`${n3(n[0])},${n3(n[1])}`);
  }
  return [...outer, ...inner].join(' ');
}

/**
 * Which points light up for a day with `count` things done: a connected path through the
 * network, walked breadth-first from a starting point that changes every day, so each day draws
 * its own constellation and every new thing done extends it.
 */
export function constellation(count: number, daySeed: number): number[] {
  const total = PLANET_POINTS.length;
  if (count <= 0) return [];
  const neighbours: number[][] = Array.from({ length: total }, () => []);
  for (const [a, b] of PLANET_EDGES) {
    neighbours[a]!.push(b);
    neighbours[b]!.push(a);
  }
  // Start on land, where the points are dense and the shape reads.
  const landPoints = PLANET_LAND.map((l, i) => (l > 0.6 ? i : -1)).filter((i) => i >= 0);
  const start = landPoints[Math.abs(Math.floor(daySeed)) % landPoints.length] ?? 0;
  const order: number[] = [start];
  const seen = new Set(order);
  for (let k = 0; k < order.length && order.length < count; k++) {
    for (const next of neighbours[order[k]!]!) {
      if (order.length >= count) break;
      if (!seen.has(next)) {
        seen.add(next);
        order.push(next);
      }
    }
  }
  return order;
}

/** The spin that turns these points (their middle) straight toward the viewer. */
export function facingSpin(points: readonly number[]): number {
  let x = 0;
  let z = 0;
  for (const i of points) {
    const p = PLANET_POINTS[i];
    if (p) {
      x += p[0];
      z += p[2];
    }
  }
  return x === 0 && z === 0 ? STILL_POSE.spin : -Math.atan2(x, z);
}
