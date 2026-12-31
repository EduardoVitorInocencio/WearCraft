import { create } from 'zustand';

import {
  applyBaseGarmentColor,
  COLOR_CUSTOMIZATION_REGIONS,
  executeColorAction,
  INITIAL_GARMENT_COLOR_STATE,
  type ColorAction,
  type ColorActionExecutionResult,
  type GarmentColorState,
} from '../features/customization/colorCustomization.ts';
import {
  applyBaseGarmentMaterial,
  executeMaterialAction,
  INITIAL_GARMENT_MATERIAL_STATE,
  MATERIAL_CUSTOMIZATION_REGIONS,
  type GarmentMaterialState,
  type MaterialAction,
  type MaterialActionExecutionResult,
} from '../features/customization/materialCatalog.ts';
import {
  executeSetMaterialPropertiesAction,
  INITIAL_GARMENT_PBR_OVERRIDES,
  resetRegionPbrOverrides,
  type GarmentPbrOverridesState,
  type PbrActionExecutionResult,
} from '../features/customization/pbrCustomization.ts';
import {
  CATALOG_PATTERN_ASSETS,
  executePatternAction,
  findOrphanUploadedPatternAssets,
  INITIAL_GARMENT_PATTERN,
  type GarmentPatternState,
  type PatternAction,
  type PatternActionExecutionResult,
  type PatternAssetRecord,
} from '../features/customization/patternCustomization.ts';
import {
  executePrintAction,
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
  executeTextureAction,
  INITIAL_GARMENT_TEXTURES_STATE,
  type GarmentTexturesState,
  type TextureAction,
  type TextureActionExecutionResult,
} from '../features/customization/textureCustomization.ts';
import type {
  GarmentRegionId as ApiGarmentRegionId,
  SetMaterialPropertiesAction,
} from '../types/api.ts';

export type StudioSaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

export interface DesignHistorySnapshot {
  readonly colors: GarmentColorState;
  readonly materials: GarmentMaterialState;
  readonly pbrOverrides: GarmentPbrOverridesState;
  readonly textures: GarmentTexturesState;
  readonly prints: readonly GarmentPrintLayer[];
  readonly pattern: GarmentPatternState | null;
}

export interface StudioSessionState {
  /** Monotonic revision counter incremented by validated design actions. */
  readonly revision: number;
  readonly savedRevision: number;
  /** Undo/redo history depth and serializable design snapshots (P07-T002/P07-T003). */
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
}

export interface StudioSessionActions {
  /** Stub mutation for shell testing until P07-T008 completes full action executor. */
  readonly recordStubEdit: () => void;
  /** Applies validated `set_color` / `reset_color` action with undo snapshot tracking. */
  readonly applyColorAction: (
    action: ColorAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => ColorActionExecutionResult;
  /** Updates base garment color with strict HEX validation and undo snapshot tracking. */
  readonly applyBaseColor: (color: string) => ColorActionExecutionResult;
  /** Applies validated `set_material` / `reset_material` action preserving unrelated layers. */
  readonly applyMaterialAction: (
    action: MaterialAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => MaterialActionExecutionResult;
  /** Updates base garment fabric material from the catalog with undo snapshot tracking. */
  readonly applyBaseMaterial: (materialId: string) => MaterialActionExecutionResult;
  /** Applies validated `set_material_properties` PBR overrides with undo snapshot tracking. */
  readonly applyMaterialPropertiesAction: (
    action: SetMaterialPropertiesAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
  ) => PbrActionExecutionResult;
  /** Applies validated physical texture actions (`set_texture`, `set_texture_scale`, `set_texture_repeat`, `set_normal_scale`, `remove_texture`). */
  readonly applyTextureAction: (
    action: TextureAction,
    supportedRegions?: readonly ApiGarmentRegionId[],
    validAssetIds?: readonly string[],
  ) => TextureActionExecutionResult;
  /** Registers a validated user-uploaded image asset for localized print placement. */
  readonly registerUploadedPrintAsset: (asset: PrintAssetRecord) => void;
  /** Applies validated localized print actions (`add_print`..`remove_print`) with undo tracking. */
  readonly applyPrintAction: (action: PrintAction) => PrintActionExecutionResult;
  /** Removes uploaded print assets no longer referenced by any active print layer. */
  readonly cleanupOrphanPrintAssets: () => readonly string[];
  /** Registers a validated user-uploaded seamless pattern image asset. */
  readonly registerUploadedPatternAsset: (asset: PatternAssetRecord) => void;
  /** Applies validated full-surface pattern actions (`set_pattern`..`remove_pattern`) with undo tracking. */
  readonly applyPatternAction: (action: PatternAction) => PatternActionExecutionResult;
  /** Removes uploaded pattern assets no longer referenced by the active pattern. */
  readonly cleanupOrphanPatternAssets: () => readonly string[];
  readonly undo: () => void;
  readonly redo: () => void;
  /** Stub save transition until P08-T006 connects IndexedDB persistence. */
  readonly saveDesign: () => void;
  readonly markSaveError: () => void;
  readonly discardUnsavedChanges: () => void;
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

  applyColorAction: (action, supportedRegions = COLOR_CUSTOMIZATION_REGIONS) => {
    const current = get();
    const result = executeColorAction(current.colors, action, supportedRegions);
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
    });
    return result;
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
    });
    return result;
  },

  applyMaterialAction: (action, supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS) => {
    const current = get();
    const result = executeMaterialAction(current.materials, action, supportedRegions);
    if (!result.ok) {
      return result;
    }
    const nextPbrOverrides =
      action.type === 'reset_material'
        ? resetRegionPbrOverrides(current.pbrOverrides, action.region)
        : current.pbrOverrides;
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      materials: result.state,
      pbrOverrides: nextPbrOverrides,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
    });
    return result;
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
    });
    return result;
  },

  applyMaterialPropertiesAction: (action, supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS) => {
    const current = get();
    const result = executeSetMaterialPropertiesAction(
      current.pbrOverrides,
      action,
      supportedRegions,
    );
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      pbrOverrides: result.state,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
    });
    return result;
  },

  applyTextureAction: (
    action,
    supportedRegions = MATERIAL_CUSTOMIZATION_REGIONS,
    validAssetIds = DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
  ) => {
    const current = get();
    const result = executeTextureAction(current.textures, action, supportedRegions, validAssetIds);
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      textures: result.state,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
    });
    return result;
  },

  registerUploadedPrintAsset: (asset) =>
    set((state) => ({
      uploadedPrintAssets: [
        ...state.uploadedPrintAssets.filter((existing) => existing.id !== asset.id),
        asset,
      ],
    })),

  applyPrintAction: (action) => {
    const current = get();
    const availableAssetIds = [
      ...STARTER_PRINT_ASSETS.map((a) => a.id),
      ...current.uploadedPrintAssets.map((a) => a.id),
    ];
    const result = executePrintAction(current.prints, action, availableAssetIds);
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      prints: result.prints,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
    });
    return result;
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
    const current = get();
    const availableAssetIds = [
      ...CATALOG_PATTERN_ASSETS.map((a) => a.id),
      ...current.uploadedPatternAssets.map((a) => a.id),
    ];
    const result = executePatternAction(current.pattern, action, availableAssetIds);
    if (!result.ok) {
      return result;
    }
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      pattern: result.pattern,
      historyPast: [...current.historyPast, captureSnapshot(current)],
      historyFuture: [],
      revision: nextRevision,
      undoCount: current.undoCount + 1,
      redoCount: 0,
      isDirty,
      saveStatus: isDirty ? 'unsaved' : 'saved',
    });
    return result;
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
      isDirty: false,
      saveStatus: 'saved',
    })),

  reset: () => {
    set(store.getInitialState());
  },
}));
