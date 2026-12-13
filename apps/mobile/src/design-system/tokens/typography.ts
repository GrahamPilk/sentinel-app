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
  display: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  title: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  heading: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.2,
  },
  body: { fontFamily: fontFamilies.sans, fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: fontFamilies.sansMedium, fontSize: 15, lineHeight: 21 },
  footnote: { fontFamily: fontFamilies.sans, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fontFamilies.sans, fontSize: 12, lineHeight: 16 },
  label: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  data: { fontFamily: fontFamilies.monoMedium, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  dataSmall: { fontFamily: fontFamilies.monoMedium, fontSize: 17, lineHeight: 22 },
  mono: { fontFamily: fontFamilies.mono, fontSize: 13, lineHeight: 18 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
