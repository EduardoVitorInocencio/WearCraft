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
import type { GarmentRegionId as ApiGarmentRegionId } from '../types/api.ts';

export type StudioSaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

export interface DesignHistorySnapshot {
  readonly colors: GarmentColorState;
  readonly materials: GarmentMaterialState;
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
      isDirty: false,
      saveStatus: 'saved',
    })),

  reset: () => {
    set(store.getInitialState());
  },
}));
