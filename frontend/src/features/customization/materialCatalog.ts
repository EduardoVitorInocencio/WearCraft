import type {
  GarmentRegionId as ApiGarmentRegionId,
  ResetMaterialAction,
  SetMaterialAction,
} from '../../types/api.ts';

export const CATALOG_MATERIAL_IDS = [
  'material-cotton',
  'material-ribbed-knit',
  'material-pique',
] as const;

export type CatalogMaterialId = (typeof CATALOG_MATERIAL_IDS)[number];

export type FabricWeaveKind = 'jersey' | 'ribbed' | 'pique';

export interface FabricPbrPreset {
  readonly roughness: number;
  readonly metalness: number;
  readonly normalScale: number;
  readonly bumpScale: number;
  readonly repeat: readonly [number, number];
}

export interface FabricCatalogEntry {
  readonly id: CatalogMaterialId;
  readonly slug: 'cotton' | 'ribbed-knit' | 'pique';
  readonly name: string;
  readonly weaveKind: FabricWeaveKind;
  readonly pbr: FabricPbrPreset;
}

export const DEFAULT_FABRIC_MATERIAL_ID: CatalogMaterialId = 'material-cotton';

export const MATERIAL_CUSTOMIZATION_REGIONS = ['body', 'collar', 'sleeves'] as const;

/**
 * Canonical MVP fabric material catalog (`P07-T003`, `FR-MATERIAL-001`).
 * Matches `frontend/src/mocks/fixtures/catalog.json` IDs (`material-cotton`,
 * `material-ribbed-knit`, `material-pique`). AI and manual selection are strictly
 * restricted to members of this catalog.
 */
export const FABRIC_MATERIAL_CATALOG: readonly FabricCatalogEntry[] = [
  {
    id: 'material-cotton',
    slug: 'cotton',
    name: 'Cotton',
    weaveKind: 'jersey',
    pbr: {
      roughness: 0.86,
      metalness: 0.0,
      normalScale: 0.35,
      bumpScale: 0.012,
      repeat: [12, 12],
    },
  },
  {
    id: 'material-ribbed-knit',
    slug: 'ribbed-knit',
    name: 'Ribbed knit',
    weaveKind: 'ribbed',
    pbr: {
      roughness: 0.78,
      metalness: 0.02,
      normalScale: 0.72,
      bumpScale: 0.028,
      repeat: [18, 10],
    },
  },
  {
    id: 'material-pique',
    slug: 'pique',
    name: 'Piqué',
    weaveKind: 'pique',
    pbr: {
      roughness: 0.82,
      metalness: 0.02,
      normalScale: 0.55,
      bumpScale: 0.022,
      repeat: [16, 16],
    },
  },
] as const;

export interface GarmentMaterialState {
  readonly baseMaterialId: CatalogMaterialId;
  readonly regionMaterials: Readonly<Partial<Record<ApiGarmentRegionId, CatalogMaterialId>>>;
}

export const INITIAL_GARMENT_MATERIAL_STATE: GarmentMaterialState = {
  baseMaterialId: DEFAULT_FABRIC_MATERIAL_ID,
  regionMaterials: {},
};

export type MaterialAction = SetMaterialAction | ResetMaterialAction;

export type MaterialActionErrorCode = 'INVALID_MATERIAL_ID' | 'UNSUPPORTED_REGION';

export type MaterialActionExecutionResult =
  | { readonly ok: true; readonly state: GarmentMaterialState }
  | {
      readonly ok: false;
      readonly state: GarmentMaterialState;
      readonly code: MaterialActionErrorCode;
      readonly message: string;
    };

/** Read-only catalog query (`get_available_materials` capability, `AI_CAPABILITIES_SPEC §3.2`). */
export function getAvailableMaterials(): readonly FabricCatalogEntry[] {
  return FABRIC_MATERIAL_CATALOG;
}

export function isCatalogMaterialId(value: string): value is CatalogMaterialId {
  return (CATALOG_MATERIAL_IDS as readonly string[]).includes(value);
}

export function getCatalogMaterial(id: string): FabricCatalogEntry | null {
  return FABRIC_MATERIAL_CATALOG.find((entry) => entry.id === id) ?? null;
}

/** Resolves effective material ID per T-shirt region (falling back to `baseMaterialId`). */
export function resolveEffectiveRegionMaterials(
  materialState: GarmentMaterialState,
): Readonly<Record<ApiGarmentRegionId, CatalogMaterialId>> {
  return {
    body: materialState.regionMaterials.body ?? materialState.baseMaterialId,
    collar: materialState.regionMaterials.collar ?? materialState.baseMaterialId,
    sleeves: materialState.regionMaterials.sleeves ?? materialState.baseMaterialId,
  };
}

/**
 * Applies a validated catalog material across the base garment (clearing per-region overrides).
 * Rejects unknown material IDs without mutating state.
 */
export function applyBaseGarmentMaterial(
  state: GarmentMaterialState,
  materialId: string,
): MaterialActionExecutionResult {
  if (!isCatalogMaterialId(materialId)) {
    return {
      ok: false,
      state,
      code: 'INVALID_MATERIAL_ID',
      message: `Material "${materialId}" is not in the supported WearCraft catalog.`,
    };
  }

  return {
    ok: true,
    state: {
      baseMaterialId: materialId,
      regionMaterials: {},
    },
  };
}

/**
 * Executes validated `set_material` and `reset_material` design actions (`FR-MATERIAL-001`).
 * Rejects unsupported regions and non-catalog materials without mutating state.
 */
export function executeMaterialAction(
  state: GarmentMaterialState,
  action: MaterialAction,
  supportedRegions: readonly ApiGarmentRegionId[] = MATERIAL_CUSTOMIZATION_REGIONS,
): MaterialActionExecutionResult {
  if (action.type === 'set_material') {
    if (!supportedRegions.includes(action.region)) {
      return {
        ok: false,
        state,
        code: 'UNSUPPORTED_REGION',
        message: `Region "${action.region}" is not supported by the active garment.`,
      };
    }

    if (!isCatalogMaterialId(action.materialId)) {
      return {
        ok: false,
        state,
        code: 'INVALID_MATERIAL_ID',
        message: `Material "${action.materialId}" is not in the supported WearCraft catalog.`,
      };
    }

    return {
      ok: true,
      state: {
        baseMaterialId: state.baseMaterialId,
        regionMaterials: {
          ...state.regionMaterials,
          [action.region]: action.materialId,
        },
      },
    };
  }

  if (action.region === 'all') {
    return {
      ok: true,
      state: {
        baseMaterialId: DEFAULT_FABRIC_MATERIAL_ID,
        regionMaterials: {},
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

  const nextRegionMaterials: Partial<Record<ApiGarmentRegionId, CatalogMaterialId>> = {
    ...state.regionMaterials,
  };
  delete nextRegionMaterials[action.region];

  return {
    ok: true,
    state: {
      baseMaterialId: state.baseMaterialId,
      regionMaterials: nextRegionMaterials,
    },
  };
}
