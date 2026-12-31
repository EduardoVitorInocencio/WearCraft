import {
  COLOR_CUSTOMIZATION_REGIONS,
  STRICT_HEX_COLOR_PATTERN,
} from '../features/customization/colorCustomization.ts';
import { CATALOG_MATERIAL_IDS } from '../features/customization/materialCatalog.ts';
import {
  PATTERN_REPEAT_BOUNDS,
  PATTERN_ROTATION_BOUNDS,
  PATTERN_SCALE_BOUNDS,
} from '../features/customization/patternCustomization.ts';
import { PBR_PROPERTY_SPECS } from '../features/customization/pbrCustomization.ts';
import {
  PRINT_ROTATION_BOUNDS,
  PRINT_SCALE_BOUNDS,
} from '../features/customization/printCustomization.ts';
import {
  TEXTURE_NORMAL_SCALE_BOUNDS,
  TEXTURE_REPEAT_BOUNDS,
  TEXTURE_SCALE_BOUNDS,
} from '../features/customization/textureCustomization.ts';
import {
  PRINT_POSITIONS,
  RESETTABLE_PROPERTIES,
  TEXTURE_TYPES,
  type Capability,
  type DesignAction,
  type ResettableRegionId,
} from '../types/api.ts';

export type RegisteredActionName =
  DesignAction['type'] | 'get_available_materials' | 'undo' | 'redo';

/**
 * The 6 mandatory preconditions defined in `specs/AI_CAPABILITIES_SPEC.md` §2 that must all
 * be satisfied before a capability becomes eligible for AI proposals.
 */
export interface CapabilityAvailabilityChecklist {
  readonly manualImplemented: boolean;
  readonly actionContractDefined: boolean;
  readonly validationImplemented: boolean;
  readonly renderingWorking: boolean;
  readonly testsPassing: boolean;
  readonly humanApproved: boolean;
}

export interface DesignActionCapabilityEntry extends Capability {
  readonly id: string;
  readonly action: RegisteredActionName;
  readonly uiOnly: boolean;
  readonly readOnly: boolean;
  readonly availabilityChecklist: CapabilityAvailabilityChecklist;
}

const APPROVED_MANUAL_CHECKLIST: CapabilityAvailabilityChecklist = {
  manualImplemented: true,
  actionContractDefined: true,
  validationImplemented: true,
  renderingWorking: true,
  testsPassing: true,
  humanApproved: true,
};

const UI_ONLY_HISTORY_CHECKLIST: CapabilityAvailabilityChecklist = {
  manualImplemented: true,
  actionContractDefined: true,
  validationImplemented: true,
  renderingWorking: true,
  testsPassing: true,
  humanApproved: false,
};

const MVP_REGIONS: ResettableRegionId[] = [...COLOR_CUSTOMIZATION_REGIONS];
const MVP_REGIONS_OR_ALL: ResettableRegionId[] = [...COLOR_CUSTOMIZATION_REGIONS, 'all'];

/**
 * Evaluates the 6-precondition Capability Availability Rule (`AI_CAPABILITIES_SPEC.md` §2).
 * Returns `true` only when the capability is not UI-only and all 6 preconditions are satisfied.
 */
export function isCapabilityAvailableToAi(entry: DesignActionCapabilityEntry): boolean {
  if (entry.uiOnly) return false;
  const c = entry.availabilityChecklist;
  return (
    c.manualImplemented &&
    c.actionContractDefined &&
    c.validationImplemented &&
    c.renderingWorking &&
    c.testsPassing &&
    c.humanApproved
  );
}

/**
 * Complete canonical Design Action Registry & Capability Contracts (`P07-T009`, `FR-AI-001`).
 * Mirrors `specs/AI_CAPABILITIES_SPEC.md` §4 (28 capabilities: 25 `DesignAction` variants +
 * read-only `get_available_materials` + UI-only `undo`/`redo`) and derives parameter bounds
 * directly from the validated customization domain modules.
 */
export const DESIGN_ACTION_CAPABILITY_REGISTRY: readonly DesignActionCapabilityEntry[] = [
  // Colors (P07-T002)
  {
    id: 'CAP-COLOR-001',
    action: 'set_color',
    description: 'Change the base color of a supported garment region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', color: 'string (HEX #RRGGBB)' },
    validationRules: { colorPattern: STRICT_HEX_COLOR_PATTERN.source },
    allowedValues: { region: MVP_REGIONS },
    preconditions: ['Region is supported in the active garment registry.'],
    expectedStateChanges:
      'Updates region color in serializable design state and increments revision.',
    sideEffects: 'Updates Three.js region material color without altering PBR or texture layers.',
    errorResponses: [{ code: 'VALIDATION_ERROR' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T002',
    relatedTests: 'frontend/tests/unit/colorCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-COLOR-002',
    action: 'reset_color',
    description: 'Reset the color of a region or all regions to default.',
    supportedRegions: MVP_REGIONS_OR_ALL,
    parameters: { region: 'ResettableRegionId' },
    validationRules: { region: 'must be body, collar, sleeves, or all' },
    allowedValues: { region: MVP_REGIONS_OR_ALL },
    preconditions: ['Region is supported or "all".'],
    expectedStateChanges: 'Clears region color override(s) back to default ivory.',
    sideEffects: 'Restores default Three.js region color while preserving materials and prints.',
    errorResponses: [{ code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T002',
    relatedTests: 'frontend/tests/unit/colorCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // Materials (P07-T003)
  {
    id: 'CAP-MATERIAL-001',
    action: 'get_available_materials',
    description: 'List supported fabric materials from the catalog.',
    parameters: {},
    validationRules: {},
    allowedValues: { materialId: [...CATALOG_MATERIAL_IDS] },
    preconditions: ['Fabric material catalog is loaded.'],
    expectedStateChanges: 'Read-only query; does not mutate design state.',
    sideEffects: 'None.',
    errorResponses: [],
    requiresConfirmation: false,
    availableToAi: true,
    uiOnly: false,
    readOnly: true,
    relatedTask: 'P07-T003',
    relatedTests: 'frontend/tests/unit/materialCatalog.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-MATERIAL-002',
    action: 'set_material',
    description: 'Apply a supported fabric material to a region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', materialId: 'CatalogMaterialId' },
    validationRules: { materialId: 'must exist in supported fabric catalog' },
    allowedValues: { region: MVP_REGIONS, materialId: [...CATALOG_MATERIAL_IDS] },
    preconditions: ['Material exists in catalog; region is supported.'],
    expectedStateChanges: 'Updates region fabric material and increments revision.',
    sideEffects: 'Applies procedural PBR weave preset while preserving region colors and decals.',
    errorResponses: [{ code: 'INVALID_MATERIAL_ID' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T003',
    relatedTests: 'frontend/tests/unit/materialCatalog.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-MATERIAL-003',
    action: 'reset_material',
    description: 'Reset the material of a region or all regions to default.',
    supportedRegions: MVP_REGIONS_OR_ALL,
    parameters: { region: 'ResettableRegionId' },
    validationRules: { region: 'must be body, collar, sleeves, or all' },
    allowedValues: { region: MVP_REGIONS_OR_ALL },
    preconditions: ['Region is supported or "all".'],
    expectedStateChanges: 'Resets region fabric material and clears region PBR overrides.',
    sideEffects:
      'Restores default cotton fabric PBR while preserving colors, prints, and patterns.',
    errorResponses: [{ code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T003',
    relatedTests: 'frontend/tests/unit/materialCatalog.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // PBR Properties (P07-T004)
  {
    id: 'CAP-PBR-001',
    action: 'set_material_properties',
    description: 'Set PBR properties (roughness, metalness, normalScale, opacity) within bounds.',
    supportedRegions: MVP_REGIONS,
    parameters: {
      region: 'GarmentRegionId',
      properties: 'MaterialPropertiesInput (roughness?, metalness?, normalScale?, opacity?)',
    },
    validationRules: {
      roughness: { min: PBR_PROPERTY_SPECS.roughness.min, max: PBR_PROPERTY_SPECS.roughness.max },
      metalness: { min: PBR_PROPERTY_SPECS.metalness.min, max: PBR_PROPERTY_SPECS.metalness.max },
      normalScale: {
        min: PBR_PROPERTY_SPECS.normalScale.min,
        max: PBR_PROPERTY_SPECS.normalScale.max,
      },
      opacity: { min: PBR_PROPERTY_SPECS.opacity.min, max: PBR_PROPERTY_SPECS.opacity.max },
      transmission: 'unsupported on opaque T-shirt fabric',
    },
    allowedValues: { region: MVP_REGIONS },
    preconditions: ['At least one supported PBR property is provided within numeric bounds.'],
    expectedStateChanges: 'Merges validated PBR overrides for the target region.',
    sideEffects: 'Updates Three.js material scalar PBR properties immediately.',
    errorResponses: [
      { code: 'VALUE_OUT_OF_RANGE' },
      { code: 'UNSUPPORTED_OPERATION' },
      { code: 'UNSUPPORTED_REGION' },
    ],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T004',
    relatedTests: 'frontend/tests/unit/pbrCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // Physical Textures (P07-T005)
  {
    id: 'CAP-TEXTURE-001',
    action: 'set_texture',
    description: 'Apply a physical texture map to a region.',
    supportedRegions: MVP_REGIONS,
    parameters: {
      region: 'GarmentRegionId',
      textureType: 'TextureType',
      assetId: 'Id',
    },
    validationRules: {
      textureType: [...TEXTURE_TYPES],
      assetId: 'must reference a validated texture asset',
    },
    allowedValues: { region: MVP_REGIONS, textureType: [...TEXTURE_TYPES] },
    requiredAssets: ['physical-texture'],
    preconditions: ['Asset is validated; region and textureType are supported.'],
    expectedStateChanges:
      'Assigns physical texture map slot for region while preserving transforms.',
    sideEffects: 'Updates Three.js physical baseColor/normal/roughness map.',
    errorResponses: [{ code: 'INVALID_ASSET_ID' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T005',
    relatedTests: 'frontend/tests/unit/textureCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-TEXTURE-002',
    action: 'set_texture_scale',
    description: 'Set texture scale for a region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', textureType: 'TextureType', scale: 'number' },
    validationRules: { scale: TEXTURE_SCALE_BOUNDS },
    allowedValues: { region: MVP_REGIONS, textureType: [...TEXTURE_TYPES] },
    preconditions: ['Target texture slot exists on region; scale within bounds.'],
    expectedStateChanges: 'Updates texture scale on the target region slot.',
    sideEffects: 'Updates UV repeat scaling on the Three.js physical map.',
    errorResponses: [{ code: 'VALUE_OUT_OF_RANGE' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T005',
    relatedTests: 'frontend/tests/unit/textureCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-TEXTURE-003',
    action: 'set_texture_repeat',
    description: 'Set texture repetition for a region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', textureType: 'TextureType', repeat: 'RepeatUV' },
    validationRules: { repeat: TEXTURE_REPEAT_BOUNDS },
    allowedValues: { region: MVP_REGIONS, textureType: [...TEXTURE_TYPES] },
    preconditions: ['Target texture slot exists on region; repeat U/V within bounds.'],
    expectedStateChanges: 'Updates UV repeat U/V on the target region slot.',
    sideEffects: 'Updates Three.js physical map repeat.',
    errorResponses: [{ code: 'VALUE_OUT_OF_RANGE' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T005',
    relatedTests: 'frontend/tests/unit/textureCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-TEXTURE-004',
    action: 'set_normal_scale',
    description: 'Set normal map relief intensity for a region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', scale: 'number' },
    validationRules: { scale: TEXTURE_NORMAL_SCALE_BOUNDS },
    allowedValues: { region: MVP_REGIONS },
    preconditions: ['Region has a normal texture map; scale within bounds.'],
    expectedStateChanges: 'Updates normal relief intensity on the region normal texture.',
    sideEffects: 'Updates Three.js material normalScale.',
    errorResponses: [{ code: 'VALUE_OUT_OF_RANGE' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T005',
    relatedTests: 'frontend/tests/unit/textureCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-TEXTURE-005',
    action: 'remove_texture',
    description: 'Remove a physical texture map from a region.',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', textureType: 'TextureType' },
    validationRules: { textureType: [...TEXTURE_TYPES] },
    allowedValues: { region: MVP_REGIONS, textureType: [...TEXTURE_TYPES] },
    preconditions: ['Region and textureType are supported.'],
    expectedStateChanges: 'Removes the specified texture channel from the region.',
    sideEffects: 'Restores base fabric procedural map for that channel.',
    errorResponses: [{ code: 'UNSUPPORTED_REGION' }, { code: 'VALIDATION_ERROR' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T005',
    relatedTests: 'frontend/tests/unit/textureCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // Localized Prints & Decals (P07-T006)
  {
    id: 'CAP-PRINT-001',
    action: 'add_print',
    description: 'Add a localized print (front/back) from a validated asset.',
    supportedRegions: ['body'],
    parameters: {
      assetId: 'Id',
      position: 'PrintPosition',
      scale: 'number (optional)',
      rotation: 'number (optional)',
      visible: 'boolean (optional)',
    },
    validationRules: {
      position: [...PRINT_POSITIONS],
      scale: PRINT_SCALE_BOUNDS,
      rotation: PRINT_ROTATION_BOUNDS,
    },
    allowedValues: { position: [...PRINT_POSITIONS] },
    requiredAssets: ['print-image'],
    preconditions: ['Asset is validated; anchor position is supported on garment.'],
    expectedStateChanges: 'Appends a new localized print layer and increments revision.',
    sideEffects: 'Projects localized DecalGeometry onto front or back torso mesh.',
    errorResponses: [
      { code: 'INVALID_ASSET_ID' },
      { code: 'UNSUPPORTED_REGION' },
      { code: 'VALUE_OUT_OF_RANGE' },
    ],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-002',
    action: 'replace_print',
    description: 'Replace an existing print asset while preserving placement and transforms.',
    parameters: { printId: 'Id', assetId: 'Id' },
    validationRules: { assetId: 'must reference an existing validated print asset' },
    requiredAssets: ['print-image'],
    preconditions: ['Target printId exists; replacement assetId is validated.'],
    expectedStateChanges: 'Updates assetId on the targeted print layer.',
    sideEffects: 'Re-renders the localized decal with the new rasterized texture.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'INVALID_ASSET_ID' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-003',
    action: 'set_print_position',
    description: 'Set print position on a supported front or back anchor.',
    supportedRegions: ['body'],
    parameters: { printId: 'Id', position: 'PrintPosition' },
    validationRules: { position: [...PRINT_POSITIONS] },
    allowedValues: { position: [...PRINT_POSITIONS] },
    preconditions: ['Target printId exists; anchor position is supported.'],
    expectedStateChanges: 'Updates print anchor position (and optional surface offset).',
    sideEffects: 'Re-projects DecalGeometry onto the selected torso side.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'UNSUPPORTED_REGION' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-004',
    action: 'set_print_scale',
    description: 'Set localized print scale.',
    parameters: { printId: 'Id', scale: 'number' },
    validationRules: { scale: PRINT_SCALE_BOUNDS },
    preconditions: ['Target printId exists; scale within bounds.'],
    expectedStateChanges: 'Updates scale on the target print layer.',
    sideEffects: 'Re-projects DecalGeometry with updated size.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-005',
    action: 'set_print_rotation',
    description: 'Set localized print rotation in degrees.',
    parameters: { printId: 'Id', rotation: 'number' },
    validationRules: { rotation: PRINT_ROTATION_BOUNDS },
    preconditions: ['Target printId exists; rotation within bounds.'],
    expectedStateChanges: 'Updates rotation on the target print layer.',
    sideEffects: 'Re-projects DecalGeometry with updated tangent-plane rotation.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-006',
    action: 'set_print_visibility',
    description: 'Toggle localized print visibility without deleting the layer.',
    parameters: { printId: 'Id', visible: 'boolean' },
    validationRules: { visible: 'boolean' },
    preconditions: ['Target printId exists.'],
    expectedStateChanges: 'Updates visible flag on the target print layer.',
    sideEffects: 'Mounts or disposes the localized decal mesh in the 3D scene.',
    errorResponses: [{ code: 'NOT_FOUND' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PRINT-007',
    action: 'remove_print',
    description: 'Remove a localized print from the garment.',
    parameters: { printId: 'Id' },
    validationRules: {},
    preconditions: ['Target printId exists.'],
    expectedStateChanges: 'Removes the print layer from state and releases asset reference.',
    sideEffects: 'Disposes associated DecalGeometry, material, and texture.',
    errorResponses: [{ code: 'NOT_FOUND' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T006',
    relatedTests: 'frontend/tests/unit/printCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // Surface Patterns (P07-T007)
  {
    id: 'CAP-PATTERN-001',
    action: 'set_pattern',
    description: 'Apply a full-surface repeating pattern from a validated asset.',
    parameters: {
      assetId: 'Id',
      repeat: 'RepeatUV (optional)',
      scale: 'number (optional)',
      rotation: 'number (optional)',
    },
    validationRules: {
      repeat: PATTERN_REPEAT_BOUNDS,
      scale: PATTERN_SCALE_BOUNDS,
      rotation: PATTERN_ROTATION_BOUNDS,
    },
    requiredAssets: ['pattern-image'],
    preconditions: ['Asset is validated; garment supports UV tiling.'],
    expectedStateChanges: 'Sets or replaces the full-surface pattern while preserving decals.',
    sideEffects: 'Applies RepeatWrapping CanvasTexture normalized for garment UV scale.',
    errorResponses: [{ code: 'INVALID_ASSET_ID' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T007',
    relatedTests: 'frontend/tests/unit/patternCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PATTERN-002',
    action: 'set_pattern_repeat',
    description: 'Set full-surface pattern UV repetition.',
    parameters: { repeat: 'RepeatUV' },
    validationRules: { repeat: PATTERN_REPEAT_BOUNDS },
    preconditions: ['An active surface pattern exists.'],
    expectedStateChanges: 'Updates repeat U/V on the active pattern.',
    sideEffects: 'Updates Three.js pattern texture repeat.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T007',
    relatedTests: 'frontend/tests/unit/patternCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PATTERN-003',
    action: 'set_pattern_scale',
    description: 'Set full-surface pattern scale.',
    parameters: { scale: 'number' },
    validationRules: { scale: PATTERN_SCALE_BOUNDS },
    preconditions: ['An active surface pattern exists.'],
    expectedStateChanges: 'Updates scale on the active pattern.',
    sideEffects: 'Updates Three.js pattern texture tiling scale.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T007',
    relatedTests: 'frontend/tests/unit/patternCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PATTERN-004',
    action: 'set_pattern_rotation',
    description: 'Set full-surface pattern rotation in degrees.',
    parameters: { rotation: 'number' },
    validationRules: { rotation: PATTERN_ROTATION_BOUNDS },
    preconditions: ['An active surface pattern exists.'],
    expectedStateChanges: 'Updates rotation on the active pattern.',
    sideEffects: 'Updates Three.js pattern texture UV rotation.',
    errorResponses: [{ code: 'NOT_FOUND' }, { code: 'VALUE_OUT_OF_RANGE' }],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T007',
    relatedTests: 'frontend/tests/unit/patternCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },
  {
    id: 'CAP-PATTERN-005',
    action: 'remove_pattern',
    description: 'Remove the active full-surface pattern.',
    parameters: {},
    validationRules: {},
    preconditions: [],
    expectedStateChanges:
      'Clears the surface pattern while preserving colors, materials, and decals.',
    sideEffects: 'Disposes pattern texture and restores underlying fabric albedo map.',
    errorResponses: [],
    requiresConfirmation: true,
    availableToAi: true,
    uiOnly: false,
    readOnly: false,
    relatedTask: 'P07-T007',
    relatedTests: 'frontend/tests/unit/patternCustomization.spec.tsx',
    availabilityChecklist: APPROVED_MANUAL_CHECKLIST,
  },

  // UI-Only Design & History Operations (P07-T010 — never available to AI)
  {
    id: 'CAP-DESIGN-001',
    action: 'reset_design',
    description: 'Reset the entire design to defaults (UI-only).',
    parameters: {},
    validationRules: {},
    preconditions: ['Invoked directly by the human user through UI controls.'],
    expectedStateChanges: 'Resets all design layers to initial defaults.',
    sideEffects: 'Restores default garment rendering state.',
    errorResponses: [{ code: 'UNSUPPORTED_OPERATION' }],
    requiresConfirmation: true,
    availableToAi: false,
    uiOnly: true,
    readOnly: false,
    relatedTask: 'P07-T010',
    relatedTests: 'frontend/tests/unit/designActionExecutor.spec.ts',
    availabilityChecklist: UI_ONLY_HISTORY_CHECKLIST,
  },
  {
    id: 'CAP-DESIGN-002',
    action: 'reset_region',
    description: 'Reset an individual region to defaults (UI-only).',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId' },
    validationRules: { region: MVP_REGIONS },
    allowedValues: { region: MVP_REGIONS },
    preconditions: ['Invoked directly by the human user through UI controls.'],
    expectedStateChanges: 'Resets color, material, PBR, and textures for the target region.',
    sideEffects: 'Restores default rendering on the target region only.',
    errorResponses: [{ code: 'UNSUPPORTED_REGION' }, { code: 'UNSUPPORTED_OPERATION' }],
    requiresConfirmation: true,
    availableToAi: false,
    uiOnly: true,
    readOnly: false,
    relatedTask: 'P07-T010',
    relatedTests: 'frontend/tests/unit/designActionExecutor.spec.ts',
    availabilityChecklist: UI_ONLY_HISTORY_CHECKLIST,
  },
  {
    id: 'CAP-DESIGN-003',
    action: 'reset_property',
    description: 'Reset an individual customization property on a region (UI-only).',
    supportedRegions: MVP_REGIONS,
    parameters: { region: 'GarmentRegionId', property: 'ResettableProperty' },
    validationRules: { region: MVP_REGIONS, property: [...RESETTABLE_PROPERTIES] },
    allowedValues: { region: MVP_REGIONS, property: [...RESETTABLE_PROPERTIES] },
    preconditions: ['Invoked directly by the human user through UI controls.'],
    expectedStateChanges: 'Resets only the specified property while preserving other layers.',
    sideEffects: 'Updates the affected Three.js layer.',
    errorResponses: [
      { code: 'UNSUPPORTED_REGION' },
      { code: 'VALIDATION_ERROR' },
      { code: 'UNSUPPORTED_OPERATION' },
    ],
    requiresConfirmation: true,
    availableToAi: false,
    uiOnly: true,
    readOnly: false,
    relatedTask: 'P07-T010',
    relatedTests: 'frontend/tests/unit/designActionExecutor.spec.ts',
    availabilityChecklist: UI_ONLY_HISTORY_CHECKLIST,
  },
  {
    id: 'CAP-DESIGN-004',
    action: 'undo',
    description: 'Undo the last committed edit (UI-only).',
    parameters: {},
    validationRules: {},
    preconditions: ['Undo history stack is non-empty.'],
    expectedStateChanges: 'Restores previous design snapshot and decrements revision.',
    sideEffects: 'Re-renders restored garment state.',
    errorResponses: [{ code: 'UNSUPPORTED_OPERATION' }],
    requiresConfirmation: false,
    availableToAi: false,
    uiOnly: true,
    readOnly: false,
    relatedTask: 'P07-T010',
    relatedTests: 'frontend/tests/unit/designActionExecutor.spec.ts',
    availabilityChecklist: UI_ONLY_HISTORY_CHECKLIST,
  },
  {
    id: 'CAP-DESIGN-005',
    action: 'redo',
    description: 'Redo the last undone edit (UI-only).',
    parameters: {},
    validationRules: {},
    preconditions: ['Redo history stack is non-empty.'],
    expectedStateChanges: 'Reapplies undone design snapshot and increments revision.',
    sideEffects: 'Re-renders reapplied garment state.',
    errorResponses: [{ code: 'UNSUPPORTED_OPERATION' }],
    requiresConfirmation: false,
    availableToAi: false,
    uiOnly: true,
    readOnly: false,
    relatedTask: 'P07-T010',
    relatedTests: 'frontend/tests/unit/designActionExecutor.spec.ts',
    availabilityChecklist: UI_ONLY_HISTORY_CHECKLIST,
  },
] as const;

const CAPABILITY_BY_ACTION = new Map<string, DesignActionCapabilityEntry>(
  DESIGN_ACTION_CAPABILITY_REGISTRY.map((entry) => [entry.action, entry]),
);

const CAPABILITY_BY_ID = new Map<string, DesignActionCapabilityEntry>(
  DESIGN_ACTION_CAPABILITY_REGISTRY.map((entry) => [entry.id, entry]),
);

export function listAllCapabilities(): readonly DesignActionCapabilityEntry[] {
  return DESIGN_ACTION_CAPABILITY_REGISTRY;
}

export function listAiAvailableCapabilities(): readonly DesignActionCapabilityEntry[] {
  return DESIGN_ACTION_CAPABILITY_REGISTRY.filter((entry) => isCapabilityAvailableToAi(entry));
}

export function listUiOnlyCapabilities(): readonly DesignActionCapabilityEntry[] {
  return DESIGN_ACTION_CAPABILITY_REGISTRY.filter((entry) => entry.uiOnly);
}

export function getCapabilityByAction(actionName: string): DesignActionCapabilityEntry | null {
  return CAPABILITY_BY_ACTION.get(actionName) ?? null;
}

export function getCapabilityById(capabilityId: string): DesignActionCapabilityEntry | null {
  return CAPABILITY_BY_ID.get(capabilityId) ?? null;
}

/**
 * Checks whether an action name is permitted for the given execution source (`manual` vs `ai`),
 * enforcing the 6-precondition AI availability gate and blocking UI-only operations for AI.
 */
export function validateActionAgainstRegistry(
  actionName: string,
  source: 'manual' | 'ai',
):
  | { readonly ok: true; readonly capability: DesignActionCapabilityEntry }
  | { readonly ok: false; readonly code: 'UNSUPPORTED_OPERATION'; readonly message: string } {
  const capability = getCapabilityByAction(actionName);
  if (!capability) {
    return {
      ok: false,
      code: 'UNSUPPORTED_OPERATION',
      message: `Action type "${actionName}" is not registered in the design action capability registry.`,
    };
  }

  if (source === 'ai' && !isCapabilityAvailableToAi(capability)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_OPERATION',
      message: capability.uiOnly
        ? `Action "${actionName}" (${capability.id}) is UI-only and cannot be executed by the AI assistant.`
        : `Action "${actionName}" (${capability.id}) is not yet approved for AI execution.`,
    };
  }

  return { ok: true, capability };
}
