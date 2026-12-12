import type { TextStyle } from 'react-native';

/** Inter for words, JetBrains Mono for data, labels and numbers (what Sentinel Code ships). */
export const fontFamilies = {
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const typography = {
  title: { fontFamily: fontFamilies.sansSemiBold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fontFamilies.sansSemiBold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fontFamilies.sans, fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: fontFamilies.sansMedium, fontSize: 15, lineHeight: 21 },
  footnote: { fontFamily: fontFamilies.sans, fontSize: 13, lineHeight: 18 },
  label: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  data: { fontFamily: fontFamilies.monoMedium, fontSize: 24, lineHeight: 30 },
  mono: { fontFamily: fontFamilies.mono, fontSize: 13, lineHeight: 18 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
