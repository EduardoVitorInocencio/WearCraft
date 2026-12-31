import { PRIMITIVE_COLORS } from '../../styles/tokens.ts';
import type {
  GarmentRegionId as ApiGarmentRegionId,
  ResetColorAction,
  SetColorAction,
} from '../../types/api.ts';

export const DEFAULT_GARMENT_BASE_COLOR = PRIMITIVE_COLORS.neutral.ivory;

export const STRICT_HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export interface PredefinedColorSwatch {
  readonly id: 'terracotta' | 'forest' | 'ivory' | 'sand' | 'charcoal';
  readonly hex: string;
}

/**
 * Canonical P07-T002 garment color palette derived from WearCraft design tokens.
 * Theme-independent: light/dark app themes never alter these garment swatch values.
 */
export const PREDEFINED_GARMENT_COLOR_PALETTE: readonly PredefinedColorSwatch[] = [
  { id: 'terracotta', hex: PRIMITIVE_COLORS.brand.terracotta500 },
  { id: 'forest', hex: PRIMITIVE_COLORS.brand.forest900 },
  { id: 'ivory', hex: PRIMITIVE_COLORS.neutral.ivory },
  { id: 'sand', hex: PRIMITIVE_COLORS.neutral.sand },
  { id: 'charcoal', hex: PRIMITIVE_COLORS.neutral.charcoal },
] as const;

export const COLOR_CUSTOMIZATION_REGIONS = ['body', 'collar', 'sleeves'] as const;

export interface GarmentColorState {
  readonly baseColor: string;
  readonly regionColors: Readonly<Partial<Record<ApiGarmentRegionId, string>>>;
}

export const INITIAL_GARMENT_COLOR_STATE: GarmentColorState = {
  baseColor: DEFAULT_GARMENT_BASE_COLOR,
  regionColors: {},
};

export type ColorAction = SetColorAction | ResetColorAction;

export type ColorActionErrorCode = 'VALIDATION_ERROR' | 'UNSUPPORTED_REGION';

export type ColorActionExecutionResult =
  | { readonly ok: true; readonly state: GarmentColorState }
  | {
      readonly ok: false;
      readonly state: GarmentColorState;
      readonly code: ColorActionErrorCode;
      readonly message: string;
    };

export function validateStrictHexColor(input: string): string | null {
  const trimmed = input.trim();
  if (!STRICT_HEX_COLOR_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed.toUpperCase();
}

/** Resolves effective HEX colors for each T-shirt region (falling back to `baseColor`). */
export function resolveEffectiveRegionColors(
  colorState: GarmentColorState,
): Readonly<Record<ApiGarmentRegionId, string>> {
  return {
    body: colorState.regionColors.body ?? colorState.baseColor,
    collar: colorState.regionColors.collar ?? colorState.baseColor,
    sleeves: colorState.regionColors.sleeves ?? colorState.baseColor,
  };
}

/**
 * Updates the base garment color and clears per-region overrides so the base color
 * applies uniformly across the garment. Rejects invalid HEX without mutating state.
 */
export function applyBaseGarmentColor(
  state: GarmentColorState,
  color: string,
): ColorActionExecutionResult {
  const normalized = validateStrictHexColor(color);
  if (!normalized) {
    return {
      ok: false,
      state,
      code: 'VALIDATION_ERROR',
      message: `Invalid HEX color "${color}". Expected format #RRGGBB.`,
    };
  }

  return {
    ok: true,
    state: {
      baseColor: normalized,
      regionColors: {},
    },
  };
}

/**
 * Executes validated `set_color` and `reset_color` design actions (`FR-COLOR-001`).
 * Rejects unsupported regions and invalid HEX formats without mutating state.
 */
export function executeColorAction(
  state: GarmentColorState,
  action: ColorAction,
  supportedRegions: readonly ApiGarmentRegionId[] = COLOR_CUSTOMIZATION_REGIONS,
): ColorActionExecutionResult {
  if (action.type === 'set_color') {
    if (!supportedRegions.includes(action.region)) {
      return {
        ok: false,
        state,
        code: 'UNSUPPORTED_REGION',
        message: `Region "${action.region}" is not supported by the active garment.`,
      };
    }

    const normalized = validateStrictHexColor(action.color);
    if (!normalized) {
      return {
        ok: false,
        state,
        code: 'VALIDATION_ERROR',
        message: `Invalid HEX color "${action.color}". Expected format #RRGGBB.`,
      };
    }

    return {
      ok: true,
      state: {
        baseColor: state.baseColor,
        regionColors: {
          ...state.regionColors,
          [action.region]: normalized,
        },
      },
    };
  }

  if (action.region === 'all') {
    return {
      ok: true,
      state: {
        baseColor: DEFAULT_GARMENT_BASE_COLOR,
        regionColors: {},
      },
    };
  }

  if (!supportedRegions.includes(action.region)) {
    return {
      ok: false,
      state,
      code: 'UNSUPPORTED_REGION',
      message: `Region "${action.region}" is not supported by the active garment.`,
    };
  }

  const nextRegionColors: Partial<Record<ApiGarmentRegionId, string>> = {
    ...state.regionColors,
  };
  delete nextRegionColors[action.region];

  return {
    ok: true,
    state: {
      baseColor: state.baseColor,
      regionColors: nextRegionColors,
    },
  };
}
