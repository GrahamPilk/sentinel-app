import { frameName, frameRate, islandLine, statusWord } from '../logic/island';

test('frames wrap around the twelve', () => {
  expect(frameName(0)).toBe('planet-00.png');
  expect(frameName(13)).toBe('planet-01.png');
  expect(frameName(-1)).toBe('planet-11.png');
});

test('the planet turns fastest while thinking', () => {
  expect(frameRate('thinking')).toBeGreaterThan(frameRate('speaking'));
  expect(frameRate('speaking')).toBeGreaterThan(frameRate('idle'));
  expect(statusWord('speaking')).toBe('Talking');
});

test('long lines are flattened and cut with an ellipsis', () => {
  expect(islandLine('a\n  b')).toBe('a b');
  const cut = islandLine('x'.repeat(200), 20);
  expect(cut).toHaveLength(20);
  expect(cut.endsWith('…')).toBe(true);
});
