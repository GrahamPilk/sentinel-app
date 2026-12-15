import { Image, type ImageStyle, type StyleProp } from 'react-native';

/* Rendered from sentinel-core brand/logo at 5x: the icon level for 40 to 200px, the small level below. */
const iconLevel = require('../../../assets/mark-icon.png');
const smallLevel = require('../../../assets/mark-small.png');

/** The mark is 1.61 times wider than it is tall (planet plus ring). */
const ASPECT = 240 / 150;

type BrandMarkProps = { width: number; style?: StyleProp<ImageStyle> };

/** The Sentinel planet. Picks the detail level that reads at this size (brand/logo/README.md). */
export function BrandMark({ width, style }: BrandMarkProps) {
  return (
    <Image
      source={width < 40 ? smallLevel : iconLevel}
      style={[{ width, height: Math.round(width / ASPECT) }, style]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="Sentinel"
    />
  );
}
