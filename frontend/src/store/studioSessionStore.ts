import { create } from 'zustand';

export type StudioSaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

export interface StudioSessionState {
  /** Monotonic revision stub replaced by the validated DesignAction executor in P07-T008. */
  readonly revision: number;
  readonly savedRevision: number;
  /** History depth stubs replaced by snapshot/action stacks in P07-T010. */
  readonly undoCount: number;
  readonly redoCount: number;
  readonly isDirty: boolean;
  readonly saveStatus: StudioSaveStatus;
}

export interface StudioSessionActions {
  /** Stub mutation for shell testing until P07-T008 wires validated design actions. */
  readonly recordStubEdit: () => void;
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
 * Zustand store stub for P05-T003 editor history and save shell controls (ADR-004).
 * Holds serializable revision/history/save flags only — never Three.js objects or DOM refs.
 */
export const useStudioSessionStore = create<StudioSessionStore>()((set, _get, store) => ({
  revision: 0,
  savedRevision: 0,
  undoCount: 0,
  redoCount: 0,
  isDirty: false,
  saveStatus: 'saved',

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

  undo: () =>
    set((state) => {
      if (state.undoCount <= 0) {
        return state;
      }
      const nextRevision = state.revision - 1;
      const isDirty = nextRevision !== state.savedRevision;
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
      isDirty: false,
      saveStatus: 'saved',
    })),

  reset: () => {
    set(store.getInitialState());
  },
}));
