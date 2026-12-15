import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '../tokens';

export type TextTone =
  'primary' | 'secondary' | 'faint' | 'accent' | 'success' | 'danger' | 'onAccent';

const toneColor: Record<TextTone, string> = {
  primary: colors.fg,
  secondary: colors.muted,
  accent: colors.nyx,
  success: colors.nyxMint,
  danger: colors.error,
  onAccent: colors.onNyx,
  faint: colors.faint,
};

export type TextProps = RNTextProps & { variant?: TypographyVariant; tone?: TextTone };

export function Text({ variant = 'body', tone = 'primary', style, ...rest }: TextProps) {
  return <RNText {...rest} style={[typography[variant], { color: toneColor[tone] }, style]} />;
}
