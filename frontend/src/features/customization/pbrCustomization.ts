import type {
  GarmentRegionId as ApiGarmentRegionId,
  MaterialPropertiesInput,
  ResettableRegionId,
  SetMaterialPropertiesAction,
} from '../../types/api.ts';
import {
  getCatalogMaterial,
  MATERIAL_CUSTOMIZATION_REGIONS,
  resolveEffectiveRegionMaterials,
  type GarmentMaterialState,
} from './materialCatalog.ts';

export type PbrPropertyKey = keyof MaterialPropertiesInput;

export interface PbrPropertySpec {
  readonly key: PbrPropertyKey;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly supported: boolean;
  readonly aiEligible: boolean;
  readonly unsupportedReason?: string;
}

/**
 * Validated numeric ranges and capability flags for PBR properties (`P07-T004`, `FR-MATERIAL-002`).
 * `transmission` is explicitly unsupported on opaque T-shirt fabric materials and hidden/disabled
 * from both manual controls and AI capabilities.
 */
export const PBR_PROPERTY_SPECS: Readonly<Record<PbrPropertyKey, PbrPropertySpec>> = {
  roughness: { key: 'roughness', min: 0, max: 1, step: 0.05, supported: true, aiEligible: true },
  metalness: { key: 'metalness', min: 0, max: 1, step: 0.05, supported: true, aiEligible: true },
  normalScale: {
    key: 'normalScale',
    min: 0,
    max: 2,
    step: 0.05,
    supported: true,
    aiEligible: true,
  },
  opacity: { key: 'opacity', min: 0, max: 1, step: 0.05, supported: true, aiEligible: true },
  transmission: {
    key: 'transmission',
    min: 0,
    max: 1,
    step: 0.05,
    supported: false,
    aiEligible: false,
    unsupportedReason: 'Transmission is not supported on opaque T-shirt fabric materials.',
  },
};

export const SUPPORTED_PBR_PROPERTY_KEYS = (
  Object.values(PBR_PROPERTY_SPECS) as readonly PbrPropertySpec[]
)
  .filter((spec) => spec.supported)
  .map((spec) => spec.key);

export interface EffectivePbrProperties {
  readonly roughness: number;
  readonly metalness: number;
  readonly normalScale: number;
  readonly opacity: number;
}

export type RegionPbrOverride = Partial<EffectivePbrProperties>;

export type GarmentPbrOverridesState = Readonly<
  Partial<Record<ApiGarmentRegionId, RegionPbrOverride>>
>;

export const INITIAL_GARMENT_PBR_OVERRIDES: GarmentPbrOverridesState = {};

export type PbrActionErrorCode =
  'VALIDATION_ERROR' | 'VALUE_OUT_OF_RANGE' | 'UNSUPPORTED_REGION' | 'UNSUPPORTED_OPERATION';

export type PbrActionExecutionResult =
  | { readonly ok: true; readonly state: GarmentPbrOverridesState }
  | {
      readonly ok: false;
      readonly state: GarmentPbrOverridesState;
      readonly code: PbrActionErrorCode;
      readonly message: string;
      readonly field?: PbrPropertyKey;
    };

/**
 * Resolves effective PBR values per T-shirt region by layering validated overrides
 * onto each region's active catalog fabric defaults.
 */
export function resolveEffectiveRegionPbr(
  materialState: GarmentMaterialState,
  overrides: GarmentPbrOverridesState,
): Readonly<Record<ApiGarmentRegionId, EffectivePbrProperties>> {
  const effectiveMaterials = resolveEffectiveRegionMaterials(materialState);

  const resolveFor = (region: ApiGarmentRegionId): EffectivePbrProperties => {
    const catalogEntry = getCatalogMaterial(effectiveMaterials[region]);
    const defaults: EffectivePbrProperties = {
      roughness: catalogEntry?.pbr.roughness ?? 0.85,
      metalness: catalogEntry?.pbr.metalness ?? 0.0,
      normalScale: catalogEntry?.pbr.normalScale ?? 0.35,
      opacity: 1,
    };
    const regionOverride = overrides[region];
    if (!regionOverride) return defaults;
    return {
      roughness: regionOverride.roughness ?? defaults.roughness,
      metalness: regionOverride.metalness ?? defaults.metalness,
      normalScale: regionOverride.normalScale ?? defaults.normalScale,
      opacity: regionOverride.opacity ?? defaults.opacity,
    };
  };

  return {
    body: resolveFor('body'),
    collar: resolveFor('collar'),
    sleeves: resolveFor('sleeves'),
  };
}

/**
 * Validates and executes a `set_material_properties` design action (`FR-MATERIAL-002`).
 * Rejects unsupported regions, unsupported properties (`transmission`), empty payloads,
 * and out-of-range numbers without mutating state.
 */
export function executeSetMaterialPropertiesAction(
  state: GarmentPbrOverridesState,
  action: SetMaterialPropertiesAction,
  supportedRegions: readonly ApiGarmentRegionId[] = MATERIAL_CUSTOMIZATION_REGIONS,
): PbrActionExecutionResult {
  if (!supportedRegions.includes(action.region)) {
    return {
      ok: false,
      state,
      code: 'UNSUPPORTED_REGION',
      message: `Region "${action.region}" is not supported by the active garment.`,
    };
  }

  const props = action.properties;
  const providedKeys = (Object.keys(props) as PbrPropertyKey[]).filter(
    (key) => props[key] !== undefined,
  );

  if (providedKeys.length === 0) {
    return {
      ok: false,
      state,
      code: 'VALIDATION_ERROR',
      message: 'set_material_properties requires at least one PBR property value.',
    };
  }

  const nextOverride: Record<string, number> = { ...(state[action.region] ?? {}) };

  for (const key of providedKeys) {
    const spec = PBR_PROPERTY_SPECS[key];
    if (!spec) {
      return {
        ok: false,
        state,
        code: 'VALIDATION_ERROR',
        message: `Unknown PBR property "${String(key)}".`,
      };
    }

    if (!spec.supported) {
      return {
        ok: false,
        state,
        code: 'UNSUPPORTED_OPERATION',
        field: key,
        message: spec.unsupportedReason ?? `PBR property "${key}" is not supported.`,
      };
    }

    const value = props[key];
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < spec.min ||
      value > spec.max
    ) {
      return {
        ok: false,
        state,
        code: 'VALUE_OUT_OF_RANGE',
        field: key,
        message: `PBR property "${key}" must be between ${spec.min} and ${spec.max}.`,
      };
    }

    nextOverride[key] = value;
  }

  return {
    ok: true,
    state: {
      ...state,
      [action.region]: nextOverride as RegionPbrOverride,
    },
  };
}

export function resetRegionPbrOverrides(
  state: GarmentPbrOverridesState,
  region: ResettableRegionId,
): GarmentPbrOverridesState {
  if (region === 'all') {
    return INITIAL_GARMENT_PBR_OVERRIDES;
  }
  if (!state[region]) {
    return state;
  }
  const next: Partial<Record<ApiGarmentRegionId, RegionPbrOverride>> = { ...state };
  delete next[region];
  return next;
}
