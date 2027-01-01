import { create } from 'zustand';

import {
  applyBaseGarmentColor,
  COLOR_CUSTOMIZATION_REGIONS,
  INITIAL_GARMENT_COLOR_STATE,
  type ColorAction,
  type ColorActionExecutionResult,
  type GarmentColorState,
} from '../features/customization/colorCustomization.ts';
import {
  applyBaseGarmentMaterial,
  INITIAL_GARMENT_MATERIAL_STATE,
  MATERIAL_CUSTOMIZATION_REGIONS,
  type GarmentMaterialState,
  type MaterialAction,
  type MaterialActionExecutionResult,
} from '../features/customization/materialCatalog.ts';
import {
  INITIAL_GARMENT_PBR_OVERRIDES,
  type GarmentPbrOverridesState,
  type PbrActionExecutionResult,
} from '../features/customization/pbrCustomization.ts';
import {
  CATALOG_PATTERN_ASSETS,
  findOrphanUploadedPatternAssets,
  INITIAL_GARMENT_PATTERN,
  type GarmentPatternState,
  type PatternAction,
  type PatternActionExecutionResult,
  type PatternAssetRecord,
} from '../features/customization/patternCustomization.ts';
import {
  findOrphanUploadedPrintAssets,
  INITIAL_GARMENT_PRINTS,
  STARTER_PRINT_ASSETS,
  type GarmentPrintLayer,
  type PrintAction,
  type PrintActionExecutionResult,
  type PrintAssetRecord,
} from '../features/customization/printCustomization.ts';
import {
  DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
  INITIAL_GARMENT_TEXTURES_STATE,
  type GarmentTexturesState,
  type TextureAction,
  type TextureActionExecutionResult,
} from '../features/customization/textureCustomization.ts';
import type {
  ApiErrorEnvelope,
  GarmentRegionId as ApiGarmentRegionId,
  ResettableProperty,
  SetMaterialPropertiesAction,
} from '../types/api.ts';
import {
  executeDesignAction,
  executeDesignActionBatch,
  type DesignActionBatchExecutionResult,
  type DesignActionExecutionContext,
  type DesignActionExecutionResult,
  type DesignActionSource,
  type DesignStateSnapshot,
  type ExecutableDesignAction,
} from './designActionExecutor.ts';

export type StudioSaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

/**
 * Bounded undo history depth (`P07-T010`, `FR-DESIGN-001`).
 * Prevents unbounded memory growth during long editing sessions while keeping recent
 * manual and approved AI edits deterministically reversible.
 */
export const MAX_DESIGN_HISTORY_DEPTH = 50;

export type DesignHistorySnapshot = DesignStateSnapshot;

export interface ExecutedActionAudit {
  readonly type: string;
  readonly source: DesignActionSource;
  readonly revision: number;
}

export interface StudioSessionState {
  /** Monotonic revision counter incremented by validated design actions. */
  readonly revision: number;
  readonly savedRevision: number;
  /** Undo/redo history depth and serializable design snapshots (P07-T002/P07-T008). */
  readonly undoCount: number;
  readonly redoCount: number;
  readonly isDirty: boolean;
  readonly saveStatus: StudioSaveStatus;
  readonly colors: GarmentColorState;
  readonly materials: GarmentMaterialState;
  readonly pbrOverrides: GarmentPbrOverridesState;
  readonly textures: GarmentTexturesState;
  readonly prints: readonly GarmentPrintLayer[];
  readonly uploadedPrintAssets: readonly PrintAssetRecord[];
  readonly pattern: GarmentPatternState | null;
  readonly uploadedPatternAssets: readonly PatternAssetRecord[];
  readonly historyPast: readonly DesignHistorySnapshot[];
  readonly historyFuture: readonly DesignHistorySnapshot[];
  readonly lastAction: ExecutedActionAudit | null;
  readonly lastError: ApiErrorEnvelope | null;
}

export interface StudioSessionActions {
  /** Stub mutation retained for P05 shell tests. */
  readonly recordStubEdit: () => void;
  /**
   * Centralized design action execution entry point (`P07-T008`, `FR-DESIGN-001`, `FR-AI-001`).
   * Both manual UI controls and approved AI proposals execute through this single validated path.
   */
  readonly executeAction: (
    action: ExecutableDesignAction,
    context?: Omit<DesignActionExecutionContext, 'currentRevision'>,
  ) => DesignActionExecutionResult;
  /**
   * Executes a multi-action batch atomically (e.g., an approved AI proposal) with optimistic
   * revision checking and single-step undo snapshot recording.
   */
  readonly executeActions: (
    actions: readonly ExecutableDesignAction[],
    context?: Omit<DesignActionExecutionContext, 'currentRevision'>,
  ) => DesignActionBatchExecutionResult;
  /** Applies validated `set_color` / `reset_color` action via the centralized executor. */
  readonly applyColorAction: (
    action: ColorAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => ColorActionExecutionResult;
  /** Updates base garment color with strict HEX validation and undo snapshot tracking. */
  readonly applyBaseColor: (color: string) => ColorActionExecutionResult;
  /** Applies validated `set_material` / `reset_material` action via the centralized executor. */
  readonly applyMaterialAction: (
    action: MaterialAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => MaterialActionExecutionResult;
  /** Updates base garment fabric material from the catalog with undo snapshot tracking. */
  readonly applyBaseMaterial: (materialId: string) => MaterialActionExecutionResult;
  /** Applies validated `set_material_properties` PBR overrides via the centralized executor. */
  readonly applyMaterialPropertiesAction: (
    action: SetMaterialPropertiesAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => PbrActionExecutionResult;
  /** Applies validated physical texture actions via the centralized executor. */
  readonly applyTextureAction: (
    action: TextureAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
    validAssetIds?: readonly string[],
  ) => TextureActionExecutionResult;
  /** Registers a validated user-uploaded image asset for localized print placement. */
  readonly registerUploadedPrintAsset: (asset: PrintAssetRecord) => void;
  /** Applies validated localized print actions via the centralized executor. */
  readonly applyPrintAction: (action: PrintAction) => PrintActionExecutionResult;
  /** Removes uploaded print assets no longer referenced by any active print layer. */
  readonly cleanupOrphanPrintAssets: () => readonly string[];
  /** Registers a validated user-uploaded seamless pattern image asset. */
  readonly registerUploadedPatternAsset: (asset: PatternAssetRecord) => void;
  /** Applies validated full-surface pattern actions via the centralized executor. */
  readonly applyPatternAction: (action: PatternAction) => PatternActionExecutionResult;
  /** Removes uploaded pattern assets no longer referenced by the active pattern. */
  readonly cleanupOrphanPatternAssets: () => readonly string[];
  readonly undo: () => void;
  readonly redo: () => void;
  /** UI-only full design reset routed through the centralized executor (undoable). */
  readonly resetDesign: () => DesignActionExecutionResult;
  /** UI-only single-region reset routed through the centralized executor (undoable). */
  readonly resetRegion: (region: ApiGarmentRegionId) => DesignActionExecutionResult;
  /** UI-only single-property reset routed through the centralized executor (undoable). */
  readonly resetProperty: (
    region: ApiGarmentRegionId,
    property: ResettableProperty,
  ) => DesignActionExecutionResult;
  /** Stub save transition until P08-T006 connects IndexedDB persistence. */
  readonly saveDesign: () => void;
  readonly markSaveError: () => void;
  readonly discardUnsavedChanges: () => void;
  readonly clearLastError: () => void;
  readonly reset: () => void;
}

export type StudioSessionStore = StudioSessionState & StudioSessionActions;

function captureSnapshot(state: StudioSessionState): DesignHistorySnapshot {
  return {
    colors: state.colors,
    materials: state.materials,
    pbrOverrides: state.pbrOverrides,
    textures: state.textures,
    prints: state.prints,
    pattern: state.pattern,
  };
}

function buildExecutionContext(
  state: StudioSessionState,
  overrides?: Omit<DesignActionExecutionContext, 'currentRevision'>,
): DesignActionExecutionContext {
  return {
    source: overrides?.source ?? 'manual',
    expectedRevision: overrides?.expectedRevision,
    currentRevision: state.revision,
    supportedRegions: overrides?.supportedRegions,
    availableTextureAssetIds:
      overrides?.availableTextureAssetIds ?? DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
    availablePrintAssetIds: overrides?.availablePrintAssetIds ?? [
      ...STARTER_PRINT_ASSETS.map((a) => a.id),
      ...state.uploadedPrintAssets.map((a) => a.id),
    ],
    availablePatternAssetIds: overrides?.availablePatternAssetIds ?? [
      ...CATALOG_PATTERN_ASSETS.map((a) => a.id),
      ...state.uploadedPatternAssets.map((a) => a.id),
    ],
    supportedPrintPositions: overrides?.supportedPrintPositions,
  };
}

/**
 * Zustand store for editor history, save shell controls, and serializable design customization
 * state (ADR-004). Never stores Three.js objects or DOM refs.
 */
export const useStudioSessionStore = create<StudioSessionStore>()((set, get, store) => ({
  revision: 0,
  savedRevision: 0,
  undoCount: 0,
  redoCount: 0,
  isDirty: false,
  saveStatus: 'saved',
  colors: INITIAL_GARMENT_COLOR_STATE,
  materials: INITIAL_GARMENT_MATERIAL_STATE,
  pbrOverrides: INITIAL_GARMENT_PBR_OVERRIDES,
  textures: INITIAL_GARMENT_TEXTURES_STATE,
  prints: INITIAL_GARMENT_PRINTS,
  uploadedPrintAssets: [],
  pattern: INITIAL_GARMENT_PATTERN,
  uploadedPatternAssets: [],
  historyPast: [],
  historyFuture: [],
  lastAction: null,
  lastError: null,

  recordStubEdit: () =>
    set((state) => {
      const nextRevision = state.revision + 1;
      const isDirty = nextRevision !== state.savedRevision;
      return {
        revision: nextRevision,
        undoCount: state.undoCount + 1,
        redoCount: 0,
        isDirty,
        saveStatus: isDirty ? 'unsaved' : 'saved',
      };
    }),

  executeAction: (action, context) => {
    const current = get();
    const snapshot = captureSnapshot(current);
    const result = executeDesignAction(snapshot, action, buildExecutionContext(current, context));
    if (!result.ok) {
      set({ lastError: result.errorEnvelope });
      return result;
    }

    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    const nextPast = [...current.historyPast, snapshot].slice(-MAX_DESIGN_HISTORY_DEPTH);
    set({
      colors: result.state.colors,
      materials: result.state.materials,
      pbrOverrides: result.state.pbrOverrides,
      textures: result.state.textures,
      prints: result.state.prints,
      pattern: result.state.pattern,
      historyPast: nextPast,
      historyFuture: [],
      revision: nextRevision,
      undoCount: Math.min(current.undoCount + 1, MAX_DESIGN_HISTORY_DEPTH),
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
      lastAction: {
        type: result.actionType,
        source: result.source,
        revision: nextRevision,
      },
      lastError: null,
    });
    return result;
  },

  executeActions: (actions, context) => {
    const current = get();
    const snapshot = captureSnapshot(current);
    const result = executeDesignActionBatch(
      snapshot,
      actions,
      buildExecutionContext(current, context),
    );
    if (!result.ok) {
      set({ lastError: result.errorEnvelope });
      return result;
    }

    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    const nextPast = [...current.historyPast, snapshot].slice(-MAX_DESIGN_HISTORY_DEPTH);
    set({
      colors: result.state.colors,
      materials: result.state.materials,
      pbrOverrides: result.state.pbrOverrides,
      textures: result.state.textures,
      prints: result.state.prints,
      pattern: result.state.pattern,
      historyPast: nextPast,
      historyFuture: [],
      revision: nextRevision,
      undoCount: Math.min(current.undoCount + 1, MAX_DESIGN_HISTORY_DEPTH),
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
      lastAction: {
        type: result.actionTypes[result.actionTypes.length - 1] ?? 'batch',
        source: result.source,
        revision: nextRevision,
      },
      lastError: null,
    });
    return result;
  },

  applyColorAction: (action, supportedRegions = COLOR_CUSTOMIZATION_REGIONS) => {
    const result = get().executeAction(action, { supportedRegions });
    if (!result.ok) {
      return {
        ok: false,
        state: result.state.colors,
        code: result.code === 'UNSUPPORTED_REGION' ? 'UNSUPPORTED_REGION' : 'VALIDATION_ERROR',
        message: result.message,
      };
    }
    return { ok: true, state: result.state.colors };
  },

  applyBaseColor: (color) => {
    const current = get();
    const result = applyBaseGarmentColor(current.colors, color);
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      colors: result.state,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
      lastAction: { type: 'set_color', source: 'manual', revision: nextRevision },
    });
    return result;
  },

  applyMaterialAction: (action, supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS) => {
    const result = get().executeAction(action, { supportedRegions });
    if (!result.ok) {
      return {
        ok: false,
        state: result.state.materials,
        code:
          result.code === 'UNSUPPORTED_REGION' || result.code === 'INVALID_MATERIAL_ID'
            ? result.code
            : 'INVALID_MATERIAL_ID',
        message: result.message,
      };
    }
    return { ok: true, state: result.state.materials };
  },

  applyBaseMaterial: (materialId) => {
    const current = get();
    const result = applyBaseGarmentMaterial(current.materials, materialId);
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      materials: result.state,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
      lastAction: { type: 'set_material', source: 'manual', revision: nextRevision },
    });
    return result;
  },

  applyMaterialPropertiesAction: (action, supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS) => {
    const result = get().executeAction(action, { supportedRegions });
    if (!result.ok) {
      return {
        ok: false,
        state: result.state.pbrOverrides,
        code:
          result.code === 'UNSUPPORTED_REGION' ||
          result.code === 'VALUE_OUT_OF_RANGE' ||
          result.code === 'UNSUPPORTED_OPERATION' ||
          result.code === 'VALIDATION_ERROR'
            ? result.code
            : 'VALIDATION_ERROR',
        message: result.message,
      };
    }
    return { ok: true, state: result.state.pbrOverrides };
  },

  applyTextureAction: (
    action,
    supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS,
    validAssetIds = DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
  ) => {
    const result = get().executeAction(action, {
      supportedRegions,
      availableTextureAssetIds: validAssetIds,
    });
    if (!result.ok) {
      return {
        ok: false,
        state: result.state.textures,
        code:
          result.code === 'UNSUPPORTED_REGION' ||
          result.code === 'INVALID_ASSET_ID' ||
          result.code === 'VALUE_OUT_OF_RANGE' ||
          result.code === 'VALIDATION_ERROR'
            ? result.code
            : 'VALIDATION_ERROR',
        message: result.message,
      };
    }
    return { ok: true, state: result.state.textures };
  },

  registerUploadedPrintAsset: (asset) =>
    set((state) => ({
      uploadedPrintAssets: [
        ...state.uploadedPrintAssets.filter((existing) => existing.id !== asset.id),
        asset,
      ],
    })),

  applyPrintAction: (action) => {
    const result = get().executeAction(action);
    if (!result.ok) {
      return {
        ok: false,
        prints: result.state.prints,
        code:
          result.code === 'INVALID_ASSET_ID' ||
          result.code === 'UNSUPPORTED_REGION' ||
          result.code === 'VALUE_OUT_OF_RANGE' ||
          result.code === 'NOT_FOUND' ||
          result.code === 'VALIDATION_ERROR'
            ? result.code
            : 'VALIDATION_ERROR',
        message: result.message,
      };
    }
    return { ok: true, prints: result.state.prints, printId: result.printId };
  },

  cleanupOrphanPrintAssets: () => {
    const current = get();
    const orphanIds = findOrphanUploadedPrintAssets(current.uploadedPrintAssets, current.prints);
    if (orphanIds.length === 0) {
      return [];
    }
    const orphanSet = new Set(orphanIds);
    set({
      uploadedPrintAssets: current.uploadedPrintAssets.filter((asset) => !orphanSet.has(asset.id)),
    });
    return orphanIds;
  },

  registerUploadedPatternAsset: (asset) =>
    set((state) => ({
      uploadedPatternAssets: [
        ...state.uploadedPatternAssets.filter((existing) => existing.id !== asset.id),
        asset,
      ],
    })),

  applyPatternAction: (action) => {
    const result = get().executeAction(action);
    if (!result.ok) {
      return {
        ok: false,
        pattern: result.state.pattern,
        code:
          result.code === 'INVALID_ASSET_ID' ||
          result.code === 'VALUE_OUT_OF_RANGE' ||
          result.code === 'NOT_FOUND' ||
          result.code === 'VALIDATION_ERROR'
            ? result.code
            : 'VALIDATION_ERROR',
        message: result.message,
      };
    }
    return { ok: true, pattern: result.state.pattern };
  },

  cleanupOrphanPatternAssets: () => {
    const current = get();
    const orphanIds = findOrphanUploadedPatternAssets(
      current.uploadedPatternAssets,
      current.pattern,
    );
    if (orphanIds.length === 0) {
      return [];
    }
    const orphanSet = new Set(orphanIds);
    set({
      uploadedPatternAssets: current.uploadedPatternAssets.filter(
        (asset) => !orphanSet.has(asset.id),
      ),
    });
    return orphanIds;
  },

  undo: () =>
    set((state) => {
      if (state.undoCount <= 0) {
        return state;
      }
      const nextRevision = state.revision - 1;
      const isDirty = nextRevision !== state.savedRevision;
      if (state.historyPast.length > 0) {
        const previous = state.historyPast[state.historyPast.length - 1];
        return {
          colors: previous.colors,
          materials: previous.materials,
          pbrOverrides: previous.pbrOverrides,
          textures: previous.textures,
          prints: previous.prints,
          pattern: previous.pattern,
          historyPast: state.historyPast.slice(0, -1),
          historyFuture: [captureSnapshot(state), ...state.historyFuture],
          revision: nextRevision,
          undoCount: state.undoCount - 1,
          redoCount: state.redoCount + 1,
          isDirty,
          saveStatus: isDirty ? 'unsaved' : 'saved',
        };
      }
      return {
        revision: nextRevision,
        undoCount: state.undoCount - 1,
        redoCount: state.redoCount + 1,
        isDirty,
        saveStatus: isDirty ? 'unsaved' : 'saved',
      };
    }),

  redo: () =>
    set((state) => {
      if (state.redoCount <= 0) {
        return state;
      }
      const nextRevision = state.revision + 1;
      const isDirty = nextRevision !== state.savedRevision;
      if (state.historyFuture.length > 0) {
        const next = state.historyFuture[0];
        return {
          colors: next.colors,
          materials: next.materials,
          pbrOverrides: next.pbrOverrides,
          textures: next.textures,
          prints: next.prints,
          pattern: next.pattern,
          historyPast: [...state.historyPast, captureSnapshot(state)],
          historyFuture: state.historyFuture.slice(1),
          revision: nextRevision,
          undoCount: state.undoCount + 1,
          redoCount: state.redoCount - 1,
          isDirty,
          saveStatus: isDirty ? 'unsaved' : 'saved',
        };
      }
      return {
        revision: nextRevision,
        undoCount: state.undoCount + 1,
        redoCount: state.redoCount - 1,
        isDirty,
        saveStatus: isDirty ? 'unsaved' : 'saved',
      };
    }),

  resetDesign: () => get().executeAction({ type: 'reset_design' }, { source: 'manual' }),

  resetRegion: (region) =>
    get().executeAction({ type: 'reset_region', region }, { source: 'manual' }),

  resetProperty: (region, property) =>
    get().executeAction({ type: 'reset_property', region, property }, { source: 'manual' }),

  saveDesign: () =>
    set((state) => ({
      savedRevision: state.revision,
      isDirty: false,
      saveStatus: 'saved',
    })),

  markSaveError: () =>
    set(() => ({
      saveStatus: 'error',
    })),

  discardUnsavedChanges: () =>
    set((state) => ({
      revision: state.savedRevision,
      undoCount: 0,
      redoCount: 0,
      historyPast: [],
      historyFuture: [],
      colors: INITIAL_GARMENT_COLOR_STATE,
      materials: INITIAL_GARMENT_MATERIAL_STATE,
      pbrOverrides: INITIAL_GARMENT_PBR_OVERRIDES,
      textures: INITIAL_GARMENT_TEXTURES_STATE,
      prints: INITIAL_GARMENT_PRINTS,
      uploadedPrintAssets: [],
      pattern: INITIAL_GARMENT_PATTERN,
      uploadedPatternAssets: [],
      lastAction: null,
      lastError: null,
      isDirty: false,
      saveStatus: 'saved',
    })),

  clearLastError: () => set({ lastError: null }),

  reset: () => {
    set(store.getInitialState());
  },
}));
