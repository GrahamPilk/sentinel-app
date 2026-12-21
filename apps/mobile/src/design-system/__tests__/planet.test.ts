import { constellation, LIMB, planetFrame, ringCut, STILL_POSE } from '../planet/planetMath';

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

describe('constellation', () => {
  it('lights a connected path that grows with each thing done', () => {
    const three = constellation(3, 7);
    const five = constellation(5, 7);
    expect(three).toHaveLength(3);
    expect(five.slice(0, 3)).toEqual(three);
  });

  it('draws a different shape on a different day', () => {
    expect(constellation(4, 1)).not.toEqual(constellation(4, 2));
  });

  it('lights nothing when nothing is done', () => {
    expect(constellation(0, 3)).toEqual([]);
  });
});
