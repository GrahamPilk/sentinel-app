import { LIMB, planetFrame, ringCut, STILL_POSE } from '../logic/planet';

describe('planetFrame', () => {
  it('draws the planet, its ring and the moon at the logo pose', () => {
    const frame = planetFrame(STILL_POSE.spin, STILL_POSE.moon, 0, 0);
    expect(frame.lines.join('').length).toBeGreaterThan(0);
    expect(frame.dots.join('').length).toBeGreaterThan(0);
    expect(frame.ringFront.length).toBeGreaterThan(0);
    // The logo's moon sits on the right, in front of the ring.
    expect(frame.moon[0]).toBeGreaterThan(LIMB);
    expect(frame.moon[3]).toBe(1);
  });

  it('turns: a different spin moves the points', () => {
    const a = planetFrame(0, 0, 0, 0);
    const b = planetFrame(0.5, 0, 0, 0);
    expect(a.dots.join('')).not.toEqual(b.dots.join(''));
  });

  it('hides the moon while it passes behind the planet', () => {
    // Straight behind the planet, seen from the camera.
    const behind = planetFrame(0, -Math.PI / 2, 0, 0);
    expect(behind.moon[3]).toBe(0);
    expect(behind.moon[4]).toBe(0);
  });

  it('swells the dots with energy', () => {
    const calm = planetFrame(1, 0, 0, 0).dots.join('');
    const loud = planetFrame(1, 0, 0, 1).dots.join('');
    expect(loud).not.toEqual(calm);
  });

  it('cuts the planet where the ring passes in front', () => {
    expect(ringCut().split(' ')).toHaveLength(98);
  });
});
