import {
  COLOR_CUSTOMIZATION_REGIONS,
  executeColorAction,
  INITIAL_GARMENT_COLOR_STATE,
  type ColorAction,
  type GarmentColorState,
} from '../features/customization/colorCustomization.ts';
import {
  executeMaterialAction,
  INITIAL_GARMENT_MATERIAL_STATE,
  MATERIAL_CUSTOMIZATION_REGIONS,
  type GarmentMaterialState,
  type MaterialAction,
} from '../features/customization/materialCatalog.ts';
import {
  executeSetMaterialPropertiesAction,
  INITIAL_GARMENT_PBR_OVERRIDES,
  resetRegionPbrOverrides,
  type GarmentPbrOverridesState,
} from '../features/customization/pbrCustomization.ts';
import {
  CATALOG_PATTERN_ASSETS,
  executePatternAction,
  INITIAL_GARMENT_PATTERN,
  type GarmentPatternState,
  type PatternAction,
} from '../features/customization/patternCustomization.ts';
import {
  executePrintAction,
  INITIAL_GARMENT_PRINTS,
  STARTER_PRINT_ASSETS,
  type GarmentPrintLayer,
  type PrintAction,
} from '../features/customization/printCustomization.ts';
import {
  DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
  executeTextureAction,
  INITIAL_GARMENT_TEXTURES_STATE,
  type GarmentTexturesState,
  type TextureAction,
} from '../features/customization/textureCustomization.ts';
import {
  PRINT_POSITIONS,
  RESETTABLE_PROPERTIES,
  type ApiErrorEnvelope,
  type DesignAction,
  type GarmentRegionId,
  type PrintPosition,
  type ResetDesignAction,
  type ResetPropertyAction,
  type ResetRegionAction,
  type ResettableProperty,
  type SetMaterialPropertiesAction,
} from '../types/api.ts';
import { validateActionAgainstRegistry } from './designActionRegistry.ts';
import { buildApiErrorEnvelope } from './designActionValidation.ts';

export type DesignActionSource = 'manual' | 'ai';

export type DesignLayerKey =
  'colors' | 'materials' | 'pbrOverrides' | 'textures' | 'prints' | 'pattern';

export interface DesignStateSnapshot {
  readonly colors: GarmentColorState;
  readonly materials: GarmentMaterialState;
  readonly pbrOverrides: GarmentPbrOverridesState;
  readonly textures: GarmentTexturesState;
  readonly prints: readonly GarmentPrintLayer[];
  readonly pattern: GarmentPatternState | null;
}

export const INITIAL_DESIGN_STATE_SNAPSHOT: DesignStateSnapshot = {
  colors: INITIAL_GARMENT_COLOR_STATE,
  materials: INITIAL_GARMENT_MATERIAL_STATE,
  pbrOverrides: INITIAL_GARMENT_PBR_OVERRIDES,
  textures: INITIAL_GARMENT_TEXTURES_STATE,
  prints: INITIAL_GARMENT_PRINTS,
  pattern: INITIAL_GARMENT_PATTERN,
};

/**
 * Discriminated union of all 25 contract `DesignAction` variants, accepting optional
 * surface `offsetX`/`offsetY` coordinates on `add_print` and `set_print_position`.
 */
export type ExecutableDesignAction =
  | ColorAction
  | MaterialAction
  | SetMaterialPropertiesAction
  | TextureAction
  | PrintAction
  | PatternAction
  | ResetDesignAction
  | ResetRegionAction
  | ResetPropertyAction;

export type DesignActionErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNSUPPORTED_OPERATION'
  | 'UNSUPPORTED_REGION'
  | 'INVALID_COLOR'
  | 'INVALID_MATERIAL_ID'
  | 'INVALID_ASSET_ID'
  | 'VALUE_OUT_OF_RANGE'
  | 'NOT_FOUND'
  | 'CONFLICT';

export interface DesignActionExecutionContext {
  readonly source?: DesignActionSource;
  readonly expectedRevision?: number;
  readonly currentRevision?: number;
  readonly supportedRegions?: readonly GarmentRegionId[];
  readonly availableTextureAssetIds?: readonly string[];
  readonly availablePrintAssetIds?: readonly string[];
  readonly availablePatternAssetIds?: readonly string[];
  readonly supportedPrintPositions?: readonly PrintPosition[];
}

export type DesignActionExecutionResult =
  | {
      readonly ok: true;
      readonly state: DesignStateSnapshot;
      readonly actionType: DesignAction['type'];
      readonly source: DesignActionSource;
      readonly changedLayers: readonly DesignLayerKey[];
      readonly printId?: string;
    }
  | {
      readonly ok: false;
      readonly state: DesignStateSnapshot;
      readonly code: DesignActionErrorCode;
      readonly message: string;
      readonly errorEnvelope: ApiErrorEnvelope;
      readonly actionType?: string;
      readonly source: DesignActionSource;
      readonly failedIndex?: number;
    };

export type DesignActionBatchExecutionResult =
  | {
      readonly ok: true;
      readonly state: DesignStateSnapshot;
      readonly appliedCount: number;
      readonly actionTypes: readonly DesignAction['type'][];
      readonly source: DesignActionSource;
      readonly changedLayers: readonly DesignLayerKey[];
    }
  | {
      readonly ok: false;
      readonly state: DesignStateSnapshot;
      readonly code: DesignActionErrorCode;
      readonly message: string;
      readonly errorEnvelope: ApiErrorEnvelope;
      readonly actionType?: string;
      readonly source: DesignActionSource;
      readonly failedIndex: number;
    };

function failSingle(
  state: DesignStateSnapshot,
  code: DesignActionErrorCode,
  message: string,
  source: DesignActionSource,
  actionType?: string,
  details?: Record<string, unknown>,
): Extract<DesignActionExecutionResult, { readonly ok: false }> {
  return {
    ok: false,
    state,
    code,
    message,
    errorEnvelope: buildApiErrorEnvelope(
      code === 'CONFLICT' ? 'REVISION_CONFLICT' : code,
      message,
      { ...(actionType ? { actionType } : {}), source, ...details },
    ),
    actionType,
    source,
  };
}

function removeRegionTextures(
  textures: GarmentTexturesState,
  region: GarmentRegionId,
): GarmentTexturesState {
  if (!(region in textures)) {
    return textures;
  }
  const next = { ...textures };
  delete next[region];
  return next;
}

function isSupportedRegion(
  region: unknown,
  supportedRegions: readonly GarmentRegionId[],
): region is GarmentRegionId {
  return typeof region === 'string' && (supportedRegions as readonly string[]).includes(region);
}

function isResettableProperty(property: unknown): property is ResettableProperty {
  return (
    typeof property === 'string' && (RESETTABLE_PROPERTIES as readonly string[]).includes(property)
  );
}

/**
 * Centralized, pure, deterministic design action executor (`P07-T008`, `FR-DESIGN-001`, `FR-AI-001`).
 *
 * Both manual UI controls and AI proposals invoke this single entry point against the
 * serializable design state snapshot — never Three.js or DOM objects (ADR-004, ADR-007).
 * Unspecified properties and unrelated layers are strictly preserved; invalid, unsupported,
 * or stale-revision actions return structured errors without mutating state.
 */
export function executeDesignAction(
  snapshot: DesignStateSnapshot,
  action: ExecutableDesignAction,
  context: DesignActionExecutionContext = {},
): DesignActionExecutionResult {
  const source: DesignActionSource = context.source ?? 'manual';

  if (
    context.expectedRevision !== undefined &&
    context.currentRevision !== undefined &&
    context.expectedRevision !== context.currentRevision
  ) {
    return failSingle(
      snapshot,
      'CONFLICT',
      `Stale design revision: expected ${context.expectedRevision}, current is ${context.currentRevision}.`,
      source,
      typeof action?.type === 'string' ? action.type : undefined,
      { expectedRevision: context.expectedRevision, currentRevision: context.currentRevision },
    );
  }

  if (!action || typeof action !== 'object' || typeof action.type !== 'string') {
    return failSingle(
      snapshot,
      'VALIDATION_ERROR',
      'Design action must be a valid object with a string "type" discriminator.',
      source,
    );
  }

  const registryCheck = validateActionAgainstRegistry(action.type, source);
  if (!registryCheck.ok) {
    return failSingle(snapshot, registryCheck.code, registryCheck.message, source, action.type);
  }

  const supportedRegions = context.supportedRegions ?? COLOR_CUSTOMIZATION_REGIONS;
  const availableTextureAssetIds =
    context.availableTextureAssetIds ?? DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS;
  const availablePrintAssetIds =
    context.availablePrintAssetIds ?? STARTER_PRINT_ASSETS.map((asset) => asset.id);
  const availablePatternAssetIds =
    context.availablePatternAssetIds ?? CATALOG_PATTERN_ASSETS.map((asset) => asset.id);
  const supportedPrintPositions = context.supportedPrintPositions ?? PRINT_POSITIONS;

  switch (action.type) {
    case 'set_color':
    case 'reset_color': {
      const res = executeColorAction(snapshot.colors, action, supportedRegions);
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      return {
        ok: true,
        state: { ...snapshot, colors: res.state },
        actionType: action.type,
        source,
        changedLayers: ['colors'],
      };
    }

    case 'set_material':
    case 'reset_material': {
      const materialRegions = context.supportedRegions ?? MATERIAL_CUSTOMIZATION_REGIONS;
      const res = executeMaterialAction(snapshot.materials, action, materialRegions);
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      const nextPbrOverrides =
        action.type === 'reset_material'
          ? resetRegionPbrOverrides(snapshot.pbrOverrides, action.region)
          : snapshot.pbrOverrides;
      const changedLayers: DesignLayerKey[] =
        action.type === 'reset_material' ? ['materials', 'pbrOverrides'] : ['materials'];
      return {
        ok: true,
        state: { ...snapshot, materials: res.state, pbrOverrides: nextPbrOverrides },
        actionType: action.type,
        source,
        changedLayers,
      };
    }

    case 'set_material_properties': {
      const materialRegions = context.supportedRegions ?? MATERIAL_CUSTOMIZATION_REGIONS;
      const res = executeSetMaterialPropertiesAction(
        snapshot.pbrOverrides,
        action,
        materialRegions,
      );
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      return {
        ok: true,
        state: { ...snapshot, pbrOverrides: res.state },
        actionType: action.type,
        source,
        changedLayers: ['pbrOverrides'],
      };
    }

    case 'set_texture':
    case 'set_texture_scale':
    case 'set_texture_repeat':
    case 'set_normal_scale':
    case 'remove_texture': {
      const textureRegions = context.supportedRegions ?? MATERIAL_CUSTOMIZATION_REGIONS;
      const res = executeTextureAction(
        snapshot.textures,
        action,
        textureRegions,
        availableTextureAssetIds,
      );
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      return {
        ok: true,
        state: { ...snapshot, textures: res.state },
        actionType: action.type,
        source,
        changedLayers: ['textures'],
      };
    }

    case 'add_print':
    case 'replace_print':
    case 'set_print_position':
    case 'set_print_scale':
    case 'set_print_rotation':
    case 'set_print_visibility':
    case 'remove_print': {
      const res = executePrintAction(
        snapshot.prints,
        action,
        availablePrintAssetIds,
        supportedPrintPositions,
      );
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      return {
        ok: true,
        state: { ...snapshot, prints: res.prints },
        actionType: action.type,
        source,
        changedLayers: ['prints'],
        printId: res.printId,
      };
    }

    case 'set_pattern':
    case 'set_pattern_repeat':
    case 'set_pattern_scale':
    case 'set_pattern_rotation':
    case 'remove_pattern': {
      const res = executePatternAction(snapshot.pattern, action, availablePatternAssetIds);
      if (!res.ok) {
        return failSingle(snapshot, res.code, res.message, source, action.type);
      }
      return {
        ok: true,
        state: { ...snapshot, pattern: res.pattern },
        actionType: action.type,
        source,
        changedLayers: ['pattern'],
      };
    }

    case 'reset_design': {
      return {
        ok: true,
        state: { ...INITIAL_DESIGN_STATE_SNAPSHOT },
        actionType: 'reset_design',
        source,
        changedLayers: ['colors', 'materials', 'pbrOverrides', 'textures', 'prints', 'pattern'],
      };
    }

    case 'reset_region': {
      if (!isSupportedRegion(action.region, supportedRegions)) {
        return failSingle(
          snapshot,
          'UNSUPPORTED_REGION',
          `Region "${String(action.region)}" is not supported on the active garment.`,
          source,
          'reset_region',
        );
      }
      const colorRes = executeColorAction(
        snapshot.colors,
        { type: 'reset_color', region: action.region },
        supportedRegions,
      );
      const materialRes = executeMaterialAction(
        snapshot.materials,
        { type: 'reset_material', region: action.region },
        supportedRegions,
      );
      const nextPbr = resetRegionPbrOverrides(snapshot.pbrOverrides, action.region);
      const nextTextures = removeRegionTextures(snapshot.textures, action.region);
      return {
        ok: true,
        state: {
          ...snapshot,
          colors: colorRes.ok ? colorRes.state : snapshot.colors,
          materials: materialRes.ok ? materialRes.state : snapshot.materials,
          pbrOverrides: nextPbr,
          textures: nextTextures,
        },
        actionType: 'reset_region',
        source,
        changedLayers: ['colors', 'materials', 'pbrOverrides', 'textures'],
      };
    }

    case 'reset_property': {
      if (!isSupportedRegion(action.region, supportedRegions)) {
        return failSingle(
          snapshot,
          'UNSUPPORTED_REGION',
          `Region "${String(action.region)}" is not supported on the active garment.`,
          source,
          'reset_property',
        );
      }
      if (!isResettableProperty(action.property)) {
        return failSingle(
          snapshot,
          'VALIDATION_ERROR',
          `Property "${String(action.property)}" is not a supported resettable property.`,
          source,
          'reset_property',
        );
      }

      if (action.property === 'color') {
        const res = executeColorAction(
          snapshot.colors,
          { type: 'reset_color', region: action.region },
          supportedRegions,
        );
        return {
          ok: true,
          state: { ...snapshot, colors: res.ok ? res.state : snapshot.colors },
          actionType: 'reset_property',
          source,
          changedLayers: ['colors'],
        };
      }

      if (action.property === 'material') {
        const res = executeMaterialAction(
          snapshot.materials,
          { type: 'reset_material', region: action.region },
          supportedRegions,
        );
        return {
          ok: true,
          state: { ...snapshot, materials: res.ok ? res.state : snapshot.materials },
          actionType: 'reset_property',
          source,
          changedLayers: ['materials'],
        };
      }

      if (action.property === 'pbr') {
        return {
          ok: true,
          state: {
            ...snapshot,
            pbrOverrides: resetRegionPbrOverrides(snapshot.pbrOverrides, action.region),
          },
          actionType: 'reset_property',
          source,
          changedLayers: ['pbrOverrides'],
        };
      }

      if (action.property === 'texture') {
        return {
          ok: true,
          state: {
            ...snapshot,
            textures: removeRegionTextures(snapshot.textures, action.region),
          },
          actionType: 'reset_property',
          source,
          changedLayers: ['textures'],
        };
      }

      if (action.property === 'print') {
        return {
          ok: true,
          state: { ...snapshot, prints: [] },
          actionType: 'reset_property',
          source,
          changedLayers: ['prints'],
        };
      }

      // property === 'pattern'
      return {
        ok: true,
        state: { ...snapshot, pattern: null },
        actionType: 'reset_property',
        source,
        changedLayers: ['pattern'],
      };
    }

    default: {
      const unknownType = (action as { readonly type?: unknown }).type;
      return failSingle(
        snapshot,
        'UNSUPPORTED_OPERATION',
        `Action type "${String(unknownType)}" is not a supported design action.`,
        source,
        typeof unknownType === 'string' ? unknownType : undefined,
      );
    }
  }
}

/**
 * Executes an ordered batch of design actions atomically (e.g., an approved multi-step AI
 * proposal). If any action fails validation or concurrency checks, the entire batch rolls back
 * and returns the untouched input snapshot with the failing index and error code.
 */
export function executeDesignActionBatch(
  snapshot: DesignStateSnapshot,
  actions: readonly ExecutableDesignAction[],
  context: DesignActionExecutionContext = {},
): DesignActionBatchExecutionResult {
  const source: DesignActionSource = context.source ?? 'manual';

  if (
    context.expectedRevision !== undefined &&
    context.currentRevision !== undefined &&
    context.expectedRevision !== context.currentRevision
  ) {
    const message = `Stale design revision: expected ${context.expectedRevision}, current is ${context.currentRevision}.`;
    return {
      ok: false,
      state: snapshot,
      code: 'CONFLICT',
      message,
      errorEnvelope: buildApiErrorEnvelope('REVISION_CONFLICT', message, {
        source,
        expectedRevision: context.expectedRevision,
        currentRevision: context.currentRevision,
      }),
      source,
      failedIndex: 0,
    };
  }

  if (!Array.isArray(actions) || actions.length === 0) {
    const message = 'Action batch must contain at least one design action.';
    return {
      ok: false,
      state: snapshot,
      code: 'VALIDATION_ERROR',
      message,
      errorEnvelope: buildApiErrorEnvelope('VALIDATION_ERROR', message, { source }),
      source,
      failedIndex: 0,
    };
  }

  let working = snapshot;
  const actionTypes: DesignAction['type'][] = [];
  const changedSet = new Set<DesignLayerKey>();

  // Step-by-step execution without re-checking expectedRevision after step 0
  const stepContext: DesignActionExecutionContext = {
    ...context,
    expectedRevision: undefined,
    currentRevision: undefined,
  };

  for (let i = 0; i < actions.length; i += 1) {
    const stepResult = executeDesignAction(working, actions[i], stepContext);
    if (!stepResult.ok) {
      return {
        ok: false,
        state: snapshot,
        code: stepResult.code,
        message: stepResult.message,
        errorEnvelope: stepResult.errorEnvelope,
        actionType: stepResult.actionType,
        source,
        failedIndex: i,
      };
    }
    working = stepResult.state;
    actionTypes.push(stepResult.actionType);
    for (const layer of stepResult.changedLayers) {
      changedSet.add(layer);
    }
  }

  return {
    ok: true,
    state: working,
    appliedCount: actionTypes.length,
    actionTypes,
    source,
    changedLayers: Array.from(changedSet),
  };
}
