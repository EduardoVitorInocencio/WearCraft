export {
  buildApiErrorEnvelope,
  getErrorTranslationKey,
  validateDesignActionInput,
  type DesignActionValidationContext,
  type DesignActionValidationResult,
} from './designActionValidation.ts';
export {
  DESIGN_ACTION_CAPABILITY_REGISTRY,
  getCapabilityByAction,
  getCapabilityById,
  isCapabilityAvailableToAi,
  listAiAvailableCapabilities,
  listAllCapabilities,
  listUiOnlyCapabilities,
  validateActionAgainstRegistry,
  type CapabilityAvailabilityChecklist,
  type DesignActionCapabilityEntry,
  type RegisteredActionName,
} from './designActionRegistry.ts';
export {
  executeDesignAction,
  executeDesignActionBatch,
  INITIAL_DESIGN_STATE_SNAPSHOT,
  type DesignActionBatchExecutionResult,
  type DesignActionErrorCode,
  type DesignActionExecutionContext,
  type DesignActionExecutionResult,
  type DesignActionSource,
  type DesignLayerKey,
  type DesignStateSnapshot,
  type ExecutableDesignAction,
} from './designActionExecutor.ts';
export {
  MAX_DESIGN_HISTORY_DEPTH,
  useStudioSessionStore,
  type DesignHistorySnapshot,
  type ExecutedActionAudit,
  type StudioSaveStatus,
  type StudioSessionActions,
  type StudioSessionState,
  type StudioSessionStore,
} from './studioSessionStore.ts';
export {
  usePreferencesStore,
  type MockAccountSession,
  type PreferencesActions,
  type PreferencesState,
  type PreferencesStore,
} from './preferencesStore.ts';
