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
import type { GarmentRegionId as ApiGarmentRegionId } from '../types/api.ts';

export type StudioSaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

export interface StudioSessionState {
  /** Monotonic revision counter incremented by validated design actions. */
  readonly revision: number;
  readonly savedRevision: number;
  /** Undo/redo history depth and serializable garment color snapshots (P07-T002). */
  readonly undoCount: number;
  readonly redoCount: number;
  readonly isDirty: boolean;
  readonly saveStatus: StudioSaveStatus;
  readonly colors: GarmentColorState;
  readonly colorPast: readonly GarmentColorState[];
  readonly colorFuture: readonly GarmentColorState[];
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
  readonly undo: () => void;
  readonly redo: () => void;
  /** Stub save transition until P08-T006 connects IndexedDB persistence. */
  readonly saveDesign: () => void;
  readonly markSaveError: () => void;
  readonly discardUnsavedChanges: () => void;
  readonly reset: () => void;
}

export type StudioSessionStore = StudioSessionState & StudioSessionActions;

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
  colorPast: [],
  colorFuture: [],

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
    const nextPast = [...current.colorPast, current.colors];
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      colors: result.state,
      colorPast: nextPast,
      colorFuture: [],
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
    const nextPast = [...current.colorPast, current.colors];
    const nextRevision = current.revision + 1;
    const isDirty = nextRevision !== current.savedRevision;
    set({
      colors: result.state,
      colorPast: nextPast,
      colorFuture: [],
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
      if (state.colorPast.length > 0) {
        const previousColors = state.colorPast[state.colorPast.length - 1];
        return {
          colors: previousColors,
          colorPast: state.colorPast.slice(0, -1),
          colorFuture: [state.colors, ...state.colorFuture],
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
      if (state.colorFuture.length > 0) {
        const nextColors = state.colorFuture[0];
        return {
          colors: nextColors,
          colorPast: [...state.colorPast, state.colors],
          colorFuture: state.colorFuture.slice(1),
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
      colorPast: [],
      colorFuture: [],
      colors: INITIAL_GARMENT_COLOR_STATE,
      isDirty: false,
      saveStatus: 'saved',
    })),

  reset: () => {
    set(store.getInitialState());
  },
}));
