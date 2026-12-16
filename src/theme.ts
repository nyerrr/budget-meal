export const colors = {
  brand: '#C94C0A',
  brandHover: '#B34309',
  brandPressed: '#9A3A08',
  brandLight: '#E07A45',
  brandSoft: '#FFE7D6',
  brandBorder: '#F2CDB8',
  brandDark: '#8F3508',
  // "Good" status role
  sage: '#067647',
  sageHover: '#05603A',
  sageSoft: '#DCFAE6',
  sageBorder: '#A6E4C4',
  sageDark: '#085D3A',
  sunshine: '#F2C84B',
  sunshineSoft: '#FEF0C7',
  text: '#1F1A17',
  textSecondary: '#5F564F',
  muted: '#7A6E66',
  bg: '#FFF4EA',
  surface: '#FFFFFF',
  surfaceHover: '#FFF6EE',
  surfaceMuted: '#FBF1E8',
  border: '#F0E2D5',
  borderStrong: '#DFCDBB',
  focusRing: '#1F1A17',
  onAccent: '#FFFFFF',
  // "Error" status role
  danger: '#B42318',
  dangerSoft: '#FEE4E2',
  dangerBorder: '#FECDCA',
  // "Warning" status role
  warning: '#B54708',
  warningSoft: '#FEF0C7',
  warningBorder: '#FEDF89',
  backdrop: 'rgba(31,26,23,0.48)',
} as const;

/** Shared 8px spacing unit; xs is the 4px half-step for compact controls. */
export const spacingUnit = 8;

export const spacing = {
  xs: spacingUnit / 2,
  sm: spacingUnit,
  md: 12,
  lg: spacingUnit * 2,
  xl: spacingUnit * 3,
  xxl: spacingUnit * 4,
  xxxl: spacingUnit * 6,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;

export const tap = { minHeight: 48 } as const;

export const layout = { maxWidth: 560 } as const;

export const tabularNums = {
  fontVariant: ['tabular-nums'] as ('tabular-nums')[],
};

export const typography = {
  display: {
    fontFamily: 'sans-serif',
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700' as const,
    letterSpacing: -0.8,
  },
  h1: {
    fontFamily: 'sans-serif',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily: 'sans-serif',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700' as const,
  },
  h3: {
    fontFamily: 'sans-serif',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontFamily: 'sans-serif',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400' as const,
  },
  caption: {
    fontFamily: 'sans-serif',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
  },
  overline: {
    fontFamily: 'sans-serif',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700' as const,
    letterSpacing: 0.8,
  },
} as const;
