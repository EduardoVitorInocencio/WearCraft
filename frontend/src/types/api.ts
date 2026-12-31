/**
 * Canonical TypeScript API contract types derived from contracts/openapi.yaml.
 *
 * Uses erasable TypeScript syntax (const tuples + union types) so this module
 * is compatible with strict TypeScript, Vite bundlers, and native Node.js type stripping.
 */

export const API_BASE_PATH = '/api/v1' as const;
export const DESIGN_SCHEMA_VERSION = '1.0' as const;
export const SESSION_COOKIE_NAME = 'wearcraft_session' as const;

export const ERROR_CODES = [
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'REVISION_CONFLICT',
  'CONFLICT',
  'PAYLOAD_TOO_LARGE',
  'VALIDATION_ERROR',
  'INVALID_ACTION_TYPE',
  'UNSUPPORTED_REGION',
  'INVALID_MATERIAL_ID',
  'INVALID_ASSET_ID',
  'VALUE_OUT_OF_RANGE',
  'UNSUPPORTED_OPERATION',
  'AI_INTERPRETATION_FAILED',
  'RATE_LIMITED',
  'IMAGE_GENERATION_FAILED',
  'INTERNAL_ERROR',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type Id = string;
export type HexColor = `#${string}`;

export interface ApiErrorPayload {
  code: ErrorCode;
  message: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

export interface ApiErrorEnvelope {
  error: ApiErrorPayload;
}

export interface HealthResponse {
  status: 'ok';
}

export interface User {
  id: Id;
  email: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export const GARMENT_TYPES = ['tshirt'] as const;
export type GarmentType = (typeof GARMENT_TYPES)[number];

export const GARMENT_REGIONS = ['body', 'collar', 'sleeves'] as const;
export type GarmentRegionId = (typeof GARMENT_REGIONS)[number];

export const RESETTABLE_REGIONS = ['body', 'collar', 'sleeves', 'all'] as const;
export type ResettableRegionId = (typeof RESETTABLE_REGIONS)[number];

export interface Garment {
  id: Id;
  type: GarmentType;
  availableRegions: GarmentRegionId[];
}

export interface Material {
  id: Id;
  name: string;
}

export const TEXTURE_TYPES = ['baseColor', 'normal', 'roughness'] as const;
export type TextureType = (typeof TEXTURE_TYPES)[number];

export const PRINT_POSITIONS = ['front_center', 'back_center'] as const;
export type PrintPosition = (typeof PRINT_POSITIONS)[number];

export const RESETTABLE_PROPERTIES = [
  'color',
  'material',
  'pbr',
  'texture',
  'print',
  'pattern',
] as const;
export type ResettableProperty = (typeof RESETTABLE_PROPERTIES)[number];

export const ALLOWED_IMAGE_MIMES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;
export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];

export interface RepeatUV {
  u: number;
  v: number;
}

export interface MaterialPropertiesInput {
  roughness?: number;
  metalness?: number;
  normalScale?: number;
  opacity?: number;
  transmission?: number;
}

export interface RegionConfiguration {
  color?: string;
  materialId?: string;
}

export interface PatternConfiguration {
  assetId?: Id;
  repeat?: RepeatUV;
  scale?: number;
  rotation?: number;
  [key: string]: unknown;
}

export interface PrintConfiguration {
  id?: Id;
  assetId?: Id;
  position?: PrintPosition;
  scale?: number;
  rotation?: number;
  visible?: boolean;
  [key: string]: unknown;
}

export interface DesignConfiguration {
  schemaVersion: typeof DESIGN_SCHEMA_VERSION;
  garmentId: Id;
  regions: Partial<Record<GarmentRegionId, RegionConfiguration>>;
  pattern: PatternConfiguration | null;
  prints: PrintConfiguration[];
}

export interface Design {
  id: Id;
  name: string;
  revision: number;
  configuration: DesignConfiguration;
}

export interface DesignInput {
  name: string;
  expectedRevision?: number;
  configuration: DesignConfiguration;
}

export interface Asset {
  id: Id;
  mime: AllowedImageMime;
  sizeBytes: number;
}

export interface AssetBinaryResponse {
  mime: AllowedImageMime;
  bytes: Uint8Array;
}

// --- Discriminated DesignAction union (25 variants matching contracts/openapi.yaml) ---

export const DESIGN_ACTION_TYPES = [
  'set_color',
  'reset_color',
  'set_material',
  'reset_material',
  'set_material_properties',
  'set_texture',
  'set_texture_scale',
  'set_texture_repeat',
  'set_normal_scale',
  'remove_texture',
  'add_print',
  'replace_print',
  'set_print_position',
  'set_print_scale',
  'set_print_rotation',
  'set_print_visibility',
  'remove_print',
  'set_pattern',
  'set_pattern_repeat',
  'set_pattern_scale',
  'set_pattern_rotation',
  'remove_pattern',
  'reset_design',
  'reset_region',
  'reset_property',
] as const;

export type DesignActionType = (typeof DESIGN_ACTION_TYPES)[number];

export const UI_ONLY_ACTION_TYPES = [
  'reset_design',
  'reset_region',
  'reset_property',
] as const;

export interface SetColorAction {
  type: 'set_color';
  region: GarmentRegionId;
  color: string;
  requiresConfirmation?: boolean;
}

export interface ResetColorAction {
  type: 'reset_color';
  region: ResettableRegionId;
  requiresConfirmation?: boolean;
}

export interface SetMaterialAction {
  type: 'set_material';
  region: GarmentRegionId;
  materialId: string;
  requiresConfirmation?: boolean;
}

export interface ResetMaterialAction {
  type: 'reset_material';
  region: ResettableRegionId;
  requiresConfirmation?: boolean;
}

export interface SetMaterialPropertiesAction {
  type: 'set_material_properties';
  region: GarmentRegionId;
  properties: MaterialPropertiesInput;
  requiresConfirmation?: boolean;
}

export interface SetTextureAction {
  type: 'set_texture';
  region: GarmentRegionId;
  textureType: TextureType;
  assetId: Id;
  requiresConfirmation?: boolean;
}

export interface SetTextureScaleAction {
  type: 'set_texture_scale';
  region: GarmentRegionId;
  textureType: TextureType;
  scale: number;
  requiresConfirmation?: boolean;
}

export interface SetTextureRepeatAction {
  type: 'set_texture_repeat';
  region: GarmentRegionId;
  textureType: TextureType;
  repeat: RepeatUV;
  requiresConfirmation?: boolean;
}

export interface SetNormalScaleAction {
  type: 'set_normal_scale';
  region: GarmentRegionId;
  scale: number;
  requiresConfirmation?: boolean;
}

export interface RemoveTextureAction {
  type: 'remove_texture';
  region: GarmentRegionId;
  textureType: TextureType;
  requiresConfirmation?: boolean;
}

export interface AddPrintAction {
  type: 'add_print';
  assetId: Id;
  position: PrintPosition;
  scale?: number;
  rotation?: number;
  visible?: boolean;
  requiresConfirmation?: boolean;
}

export interface ReplacePrintAction {
  type: 'replace_print';
  printId: Id;
  assetId: Id;
  requiresConfirmation?: boolean;
}

export interface SetPrintPositionAction {
  type: 'set_print_position';
  printId: Id;
  position: PrintPosition;
  requiresConfirmation?: boolean;
}

export interface SetPrintScaleAction {
  type: 'set_print_scale';
  printId: Id;
  scale: number;
  requiresConfirmation?: boolean;
}

export interface SetPrintRotationAction {
  type: 'set_print_rotation';
  printId: Id;
  rotation: number;
  requiresConfirmation?: boolean;
}

export interface SetPrintVisibilityAction {
  type: 'set_print_visibility';
  printId: Id;
  visible: boolean;
  requiresConfirmation?: boolean;
}

export interface RemovePrintAction {
  type: 'remove_print';
  printId: Id;
  requiresConfirmation?: boolean;
}

export interface SetPatternAction {
  type: 'set_pattern';
  assetId: Id;
  repeat?: RepeatUV;
  scale?: number;
  rotation?: number;
  requiresConfirmation?: boolean;
}

export interface SetPatternRepeatAction {
  type: 'set_pattern_repeat';
  repeat: RepeatUV;
  requiresConfirmation?: boolean;
}

export interface SetPatternScaleAction {
  type: 'set_pattern_scale';
  scale: number;
  requiresConfirmation?: boolean;
}

export interface SetPatternRotationAction {
  type: 'set_pattern_rotation';
  rotation: number;
  requiresConfirmation?: boolean;
}

export interface RemovePatternAction {
  type: 'remove_pattern';
  requiresConfirmation?: boolean;
}

export interface ResetDesignAction {
  type: 'reset_design';
  requiresConfirmation?: boolean;
}

export interface ResetRegionAction {
  type: 'reset_region';
  region: GarmentRegionId;
  requiresConfirmation?: boolean;
}

export interface ResetPropertyAction {
  type: 'reset_property';
  region: GarmentRegionId;
  property: ResettableProperty;
  requiresConfirmation?: boolean;
}

export type DesignAction =
  | SetColorAction
  | ResetColorAction
  | SetMaterialAction
  | ResetMaterialAction
  | SetMaterialPropertiesAction
  | SetTextureAction
  | SetTextureScaleAction
  | SetTextureRepeatAction
  | SetNormalScaleAction
  | RemoveTextureAction
  | AddPrintAction
  | ReplacePrintAction
  | SetPrintPositionAction
  | SetPrintScaleAction
  | SetPrintRotationAction
  | SetPrintVisibilityAction
  | RemovePrintAction
  | SetPatternAction
  | SetPatternRepeatAction
  | SetPatternScaleAction
  | SetPatternRotationAction
  | RemovePatternAction
  | ResetDesignAction
  | ResetRegionAction
  | ResetPropertyAction;

export interface Capability {
  id: string;
  action: string;
  description: string;
  supportedRegions?: ResettableRegionId[];
  parameters?: Record<string, unknown>;
  validationRules?: Record<string, unknown>;
  allowedValues?: Record<string, unknown>;
  requiredAssets?: string[];
  preconditions?: string[];
  expectedStateChanges?: string;
  sideEffects?: string;
  errorResponses?: Record<string, unknown>[];
  requiresConfirmation?: boolean;
  availableToAi: boolean;
  relatedTask?: string;
  relatedTests?: string;
}

export const PROPOSAL_STATUSES = [
  'pending',
  'confirmed',
  'rejected',
  'stale',
] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export interface Proposal {
  id: Id;
  designId: Id;
  baseRevision: number;
  status: ProposalStatus;
  actions: DesignAction[];
  requiresConfirmation: boolean;
}

export interface AiSessionInput {
  designId: Id;
}

export interface AiSessionResponse {
  id: Id;
}

export interface AiMessageInput {
  message: string;
  baseRevision: number;
}

export interface GeneratePrintInput {
  prompt: string;
}

export interface GeneratePatternInput {
  prompt: string;
  seamless?: boolean;
}

export interface ListDesignsQuery {
  limit?: number;
}

// --- Normalized API Client result types ---

export interface ApiSuccessResult<T> {
  ok: true;
  status: number;
  data: T;
  headers: Record<string, string>;
}

export interface ApiErrorResult {
  ok: false;
  status: number;
  error: ApiErrorPayload;
  headers: Record<string, string>;
}

export type ApiResult<T> = ApiSuccessResult<T> | ApiErrorResult;

// --- Mock scenario protocol (development & contract tests only) ---

export const MOCK_HEADERS = {
  scenario: 'x-mock-scenario',
  delayMs: 'x-mock-delay-ms',
} as const;

export const MOCK_SCENARIOS = [
  'default',
  'success',
  'bad_request',
  'unauthorized',
  'forbidden',
  'not_found',
  'revision_conflict',
  'conflict',
  'payload_too_large',
  'validation_error',
  'ai_parse_failure',
  'rate_limited',
  'server_error',
  'image_generation_failed',
  'network_error',
] as const;

export type MockScenario = (typeof MOCK_SCENARIOS)[number];
