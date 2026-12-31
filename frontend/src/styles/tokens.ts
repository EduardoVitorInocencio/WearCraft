/**
 * Typed WearCraft design token registry.
 * Mirrors design/tokens/wearcraft.tokens.json and frontend/src/styles/tokens.css
 * for programmatic access (e.g. Component Playground, garment swatches, and tests).
 */

export const PRIMITIVE_COLORS = {
  brand: {
    forest900: '#153D32',
    forest950: '#0B3028',
    terracotta500: '#B96C52',
    terracotta700: '#904B34',
  },
  neutral: {
    ivory: '#F7F3EF',
    sand: '#E5DED5',
    white: '#FFFFFF',
    charcoal: '#1C1C19',
    muted: '#605E5B',
    border: '#E6E2DE',
  },
  lightSurface: {
    lowest: '#FFFFFF',
    low: '#FEFCFA',
    container: '#F4F0EC',
    high: '#E5DED5',
  },
  feedback: {
    error: '#BA1A1A',
    success: '#28774F',
    warning: '#925615',
  },
  dark: {
    background: '#161D1A',
    surfaceLow: '#1C2420',
    surface: '#222B26',
    elevated: '#2C3932',
    foreground: '#F7F3EF',
    muted: '#C3CDC5',
    border: '#48574D',
    primary: '#A8D0B9',
    primaryHover: '#BEE0CC',
    accent: '#E7A78F',
    error: '#FFB4AA',
    success: '#8BDBAD',
    warning: '#F1C17A',
  },
} as const;

/**
 * Theme-independent garment swatch colors.
 * App theme (light/dark) must never mutate garment swatch hex values (FR-PREF-001).
 */
export const GARMENT_SWATCH_TOKENS = {
  olive: '#586646',
  navy: '#1A2942',
  ivory: '#F7F3EF',
  charcoal: '#1C1C19',
  forest: '#153D32',
  terracotta: '#B96C52',
} as const;

export type GarmentSwatchKey = keyof typeof GARMENT_SWATCH_TOKENS;

export interface SemanticColorTokens {
  readonly background: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly surfaceLowest: string;
  readonly surfaceLow: string;
  readonly surfaceContainer: string;
  readonly surfaceHigh: string;
  readonly foreground: string;
  readonly foregroundMuted: string;
  readonly primary: string;
  readonly primaryHover: string;
  readonly onPrimary: string;
  readonly secondary: string;
  readonly border: string;
  readonly ring: string;
  readonly destructive: string;
  readonly onDestructive: string;
  readonly success: string;
  readonly warning: string;
  readonly aiAccent: string;
}

export const SEMANTIC_COLORS: Readonly<Record<'light' | 'dark', SemanticColorTokens>> = {
  light: {
    background: PRIMITIVE_COLORS.neutral.ivory,
    surface: PRIMITIVE_COLORS.neutral.white,
    surfaceElevated: PRIMITIVE_COLORS.neutral.white,
    surfaceLowest: PRIMITIVE_COLORS.lightSurface.lowest,
    surfaceLow: PRIMITIVE_COLORS.lightSurface.low,
    surfaceContainer: PRIMITIVE_COLORS.lightSurface.container,
    surfaceHigh: PRIMITIVE_COLORS.lightSurface.high,
    foreground: PRIMITIVE_COLORS.neutral.charcoal,
    foregroundMuted: PRIMITIVE_COLORS.neutral.muted,
    primary: PRIMITIVE_COLORS.brand.forest900,
    primaryHover: PRIMITIVE_COLORS.brand.forest950,
    onPrimary: PRIMITIVE_COLORS.neutral.white,
    secondary: PRIMITIVE_COLORS.neutral.sand,
    border: PRIMITIVE_COLORS.neutral.border,
    ring: PRIMITIVE_COLORS.brand.forest900,
    destructive: PRIMITIVE_COLORS.feedback.error,
    onDestructive: PRIMITIVE_COLORS.neutral.white,
    success: PRIMITIVE_COLORS.feedback.success,
    warning: PRIMITIVE_COLORS.feedback.warning,
    aiAccent: PRIMITIVE_COLORS.brand.terracotta700,
  },
  dark: {
    background: PRIMITIVE_COLORS.dark.background,
    surface: PRIMITIVE_COLORS.dark.surface,
    surfaceElevated: PRIMITIVE_COLORS.dark.elevated,
    surfaceLowest: PRIMITIVE_COLORS.dark.background,
    surfaceLow: PRIMITIVE_COLORS.dark.surfaceLow,
    surfaceContainer: PRIMITIVE_COLORS.dark.surface,
    surfaceHigh: PRIMITIVE_COLORS.dark.elevated,
    foreground: PRIMITIVE_COLORS.dark.foreground,
    foregroundMuted: PRIMITIVE_COLORS.dark.muted,
    primary: PRIMITIVE_COLORS.dark.primary,
    primaryHover: PRIMITIVE_COLORS.dark.primaryHover,
    onPrimary: PRIMITIVE_COLORS.dark.background,
    secondary: PRIMITIVE_COLORS.dark.elevated,
    border: PRIMITIVE_COLORS.dark.border,
    ring: PRIMITIVE_COLORS.dark.primary,
    destructive: PRIMITIVE_COLORS.dark.error,
    onDestructive: PRIMITIVE_COLORS.dark.background,
    success: PRIMITIVE_COLORS.dark.success,
    warning: PRIMITIVE_COLORS.dark.warning,
    aiAccent: PRIMITIVE_COLORS.dark.accent,
  },
} as const;

export const SPACING_SCALE_PX = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96] as const;

export const LAYOUT_SIZING_PX = {
  touchTarget: 44,
  control: 40,
  icon: 20,
  navPill: 44,
  swatch: 28,
  inspector: 320,
  aiDrawer: 384,
  toolDockWidth: 58,
  swatchRailWidth: 50,
} as const;

export const RADIUS_SCALE_PX = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export const BREAKPOINTS_PX = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export const TYPOGRAPHY_TOKENS = {
  fontFamily: {
    display: 'Mulish',
    sans: 'Instrument Sans',
    mono: 'Spline Sans Mono',
  },
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const MOTION_TOKENS = {
  durationMs: {
    stateChange: 120,
    control: 150,
    panel: 220,
    dialog: 300,
  },
  easing: {
    standard: 'cubic-bezier(0, 0, 0.2, 1)',
  },
} as const;
