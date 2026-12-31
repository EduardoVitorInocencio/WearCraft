import {
  TEXTURE_TYPES,
  type GarmentRegionId as ApiGarmentRegionId,
  type RemoveTextureAction,
  type RepeatUV,
  type SetNormalScaleAction,
  type SetTextureAction,
  type SetTextureRepeatAction,
  type SetTextureScaleAction,
  type TextureType,
} from '../../types/api.ts';
import { MATERIAL_CUSTOMIZATION_REGIONS } from './materialCatalog.ts';

export const PHYSICAL_TEXTURE_KINDS = ['linen', 'twill', 'slub', 'fleece'] as const;
export type PhysicalTextureKind = (typeof PHYSICAL_TEXTURE_KINDS)[number];

export interface PhysicalTextureAsset {
  readonly id: string;
  readonly kind: PhysicalTextureKind;
  readonly name: string;
  readonly supportedTypes: readonly TextureType[];
}

/**
 * Predefined procedural physical fabric texture assets (`P07-T005`, `FR-MATERIAL-001–002`).
 * Independent from surface visual patterns (`P07-T007`) and localized decals (`P07-T006`).
 */
export const PHYSICAL_TEXTURE_ASSETS: readonly PhysicalTextureAsset[] = [
  {
    id: 'tex-linen-weave',
    kind: 'linen',
    name: 'Linen weave',
    supportedTypes: ['baseColor', 'normal', 'roughness'],
  },
  {
    id: 'tex-heavy-twill',
    kind: 'twill',
    name: 'Heavy twill',
    supportedTypes: ['baseColor', 'normal', 'roughness'],
  },
  {
    id: 'tex-brushed-slub',
    kind: 'slub',
    name: 'Brushed slub',
    supportedTypes: ['baseColor', 'normal', 'roughness'],
  },
  {
    id: 'tex-fine-fleece',
    kind: 'fleece',
    name: 'Fine fleece',
    supportedTypes: ['baseColor', 'normal', 'roughness'],
  },
] as const;

export const DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS: readonly string[] = PHYSICAL_TEXTURE_ASSETS.map(
  (asset) => asset.id,
);

export const TEXTURE_SCALE_BOUNDS = { min: 0.25, max: 4, step: 0.25 } as const;
export const TEXTURE_REPEAT_BOUNDS = { min: 0.25, max: 8, step: 0.25 } as const;
export const TEXTURE_NORMAL_SCALE_BOUNDS = { min: 0, max: 3, step: 0.1 } as const;

export interface RegionTextureSlot {
  readonly assetId: string;
  readonly scale: number;
  readonly repeat: RepeatUV;
}

export interface RegionTexturesConfig {
  readonly baseColor?: RegionTextureSlot;
  readonly normal?: RegionTextureSlot;
  readonly roughness?: RegionTextureSlot;
  readonly normalScale?: number;
}

export type GarmentTexturesState = Readonly<
  Partial<Record<ApiGarmentRegionId, RegionTexturesConfig>>
>;

export const INITIAL_GARMENT_TEXTURES_STATE: GarmentTexturesState = {};

export type TextureAction =
  | SetTextureAction
  | SetTextureScaleAction
  | SetTextureRepeatAction
  | SetNormalScaleAction
  | RemoveTextureAction;

export type TextureActionErrorCode =
  'VALIDATION_ERROR' | 'INVALID_ASSET_ID' | 'VALUE_OUT_OF_RANGE' | 'UNSUPPORTED_REGION';

export type TextureActionExecutionResult =
  | { readonly ok: true; readonly state: GarmentTexturesState }
  | {
      readonly ok: false;
      readonly state: GarmentTexturesState;
      readonly code: TextureActionErrorCode;
      readonly message: string;
    };

export function getPhysicalTextureAsset(assetId: string): PhysicalTextureAsset | null {
  return PHYSICAL_TEXTURE_ASSETS.find((entry) => entry.id === assetId) ?? null;
}

function isValidTextureType(value: string): value is TextureType {
  return (TEXTURE_TYPES as readonly string[]).includes(value);
}

/**
 * Validates and executes physical texture customization actions:
 * `set_texture`, `set_texture_scale`, `set_texture_repeat`, `set_normal_scale`, `remove_texture`.
 * Rejects invalid asset IDs, unsupported regions, and out-of-range values without mutating state.
 */
export function executeTextureAction(
  state: GarmentTexturesState,
  action: TextureAction,
  supportedRegions: readonly ApiGarmentRegionId[] = MATERIAL_CUSTOMIZATION_REGIONS,
  validAssetIds: readonly string[] = DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
): TextureActionExecutionResult {
  if (!supportedRegions.includes(action.region)) {
    return {
      ok: false,
      state,
      code: 'UNSUPPORTED_REGION',
      message: `Region "${action.region}" is not supported by the active garment.`,
    };
  }

  const currentRegion: RegionTexturesConfig = state[action.region] ?? {};

  if (action.type === 'set_normal_scale') {
    if (
      typeof action.scale !== 'number' ||
      !Number.isFinite(action.scale) ||
      action.scale < TEXTURE_NORMAL_SCALE_BOUNDS.min ||
      action.scale > TEXTURE_NORMAL_SCALE_BOUNDS.max
    ) {
      return {
        ok: false,
        state,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Normal scale must be between ${TEXTURE_NORMAL_SCALE_BOUNDS.min} and ${TEXTURE_NORMAL_SCALE_BOUNDS.max}.`,
      };
    }

    return {
      ok: true,
      state: {
        ...state,
        [action.region]: {
          ...currentRegion,
          normalScale: action.scale,
        },
      },
    };
  }

  if (!isValidTextureType(action.textureType)) {
    return {
      ok: false,
      state,
      code: 'VALIDATION_ERROR',
      message: `Unsupported textureType "${String(action.textureType)}".`,
    };
  }

  if (action.type === 'set_texture') {
    if (!action.assetId || !validAssetIds.includes(action.assetId)) {
      return {
        ok: false,
        state,
        code: 'INVALID_ASSET_ID',
        message: `Texture asset "${action.assetId}" does not exist.`,
      };
    }

    const existingSlot = currentRegion[action.textureType];
    const nextSlot: RegionTextureSlot = {
      assetId: action.assetId,
      scale: existingSlot?.scale ?? 1,
      repeat: existingSlot?.repeat ?? { u: 1, v: 1 },
    };

    return {
      ok: true,
      state: {
        ...state,
        [action.region]: {
          ...currentRegion,
          [action.textureType]: nextSlot,
        },
      },
    };
  }

  if (action.type === 'set_texture_scale') {
    if (
      typeof action.scale !== 'number' ||
      !Number.isFinite(action.scale) ||
      action.scale < TEXTURE_SCALE_BOUNDS.min ||
      action.scale > TEXTURE_SCALE_BOUNDS.max
    ) {
      return {
        ok: false,
        state,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Texture scale must be between ${TEXTURE_SCALE_BOUNDS.min} and ${TEXTURE_SCALE_BOUNDS.max}.`,
      };
    }

    const existingSlot = currentRegion[action.textureType];
    if (!existingSlot) {
      return {
        ok: false,
        state,
        code: 'VALIDATION_ERROR',
        message: `No "${action.textureType}" texture is assigned to region "${action.region}".`,
      };
    }

    return {
      ok: true,
      state: {
        ...state,
        [action.region]: {
          ...currentRegion,
          [action.textureType]: {
            ...existingSlot,
            scale: action.scale,
          },
        },
      },
    };
  }

  if (action.type === 'set_texture_repeat') {
    const { u, v } = action.repeat;
    if (
      typeof u !== 'number' ||
      typeof v !== 'number' ||
      !Number.isFinite(u) ||
      !Number.isFinite(v) ||
      u < TEXTURE_REPEAT_BOUNDS.min ||
      u > TEXTURE_REPEAT_BOUNDS.max ||
      v < TEXTURE_REPEAT_BOUNDS.min ||
      v > TEXTURE_REPEAT_BOUNDS.max
    ) {
      return {
        ok: false,
        state,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Texture repeat U/V must be between ${TEXTURE_REPEAT_BOUNDS.min} and ${TEXTURE_REPEAT_BOUNDS.max}.`,
      };
    }

    const existingSlot = currentRegion[action.textureType];
    if (!existingSlot) {
      return {
        ok: false,
        state,
        code: 'VALIDATION_ERROR',
        message: `No "${action.textureType}" texture is assigned to region "${action.region}".`,
      };
    }

    return {
      ok: true,
      state: {
        ...state,
        [action.region]: {
          ...currentRegion,
          [action.textureType]: {
            ...existingSlot,
            repeat: { u, v },
          },
        },
      },
    };
  }

  // remove_texture
  const nextRegion: Partial<RegionTexturesConfig> = { ...currentRegion };
  delete nextRegion[action.textureType];

  const hasRemaining =
    Boolean(nextRegion.baseColor) ||
    Boolean(nextRegion.normal) ||
    Boolean(nextRegion.roughness) ||
    nextRegion.normalScale !== undefined;

  if (!hasRemaining) {
    const nextState: Partial<Record<ApiGarmentRegionId, RegionTexturesConfig>> = { ...state };
    delete nextState[action.region];
    return { ok: true, state: nextState };
  }

  return {
    ok: true,
    state: {
      ...state,
      [action.region]: nextRegion,
    },
  };
}
