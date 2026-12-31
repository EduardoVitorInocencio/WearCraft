/**
 * Garment registry contract types for P06-T001 (FR-GARMENT-001, ADR-007).
 * Pure TypeScript metadata and resolution types — zero Three.js runtime imports.
 */

export const MVP_GARMENT_TYPES = ['tshirt'] as const;
export type GarmentType = (typeof MVP_GARMENT_TYPES)[number];

export const GARMENT_REGION_IDS = ['body', 'collar', 'sleeves', 'pocket', 'hem'] as const;
export type GarmentRegionId = (typeof GARMENT_REGION_IDS)[number];

export const REQUIRED_GARMENT_REGIONS = ['body'] as const satisfies readonly GarmentRegionId[];

export const SUPPORTED_GARMENT_VIEWS = ['front', 'back'] as const;
export type GarmentViewSide = (typeof SUPPORTED_GARMENT_VIEWS)[number];

export type Vec3Tuple = readonly [number, number, number];
export type Vec2Tuple = readonly [number, number];

export interface GarmentLicenseMetadata {
  readonly spdxId: string;
  readonly licenseUrl: string;
  readonly author: string;
  readonly title: string;
  readonly sourceUrl: string;
  readonly attributionRequired: boolean;
  readonly permittedForMvp: boolean;
  readonly userAuthorizationRecorded: boolean;
}

export interface GarmentMaterialSlot {
  readonly index: number;
  readonly name: string;
  readonly sharedByRegions: readonly GarmentRegionId[];
  /** True when multiple business regions share one source glTF material and need runtime cloning. */
  readonly requiresInstanceCloning: boolean;
}

export interface PrintAnchorDefinition {
  readonly side: GarmentViewSide;
  readonly targetRegion: GarmentRegionId;
  readonly position: Vec3Tuple;
  readonly normal: Vec3Tuple;
  readonly maxSize: Vec2Tuple;
}

export interface GarmentUvCapabilities {
  readonly hasTexCoord0: boolean;
  /** True when TEXCOORD_0 coordinates lie within [0, 1] without runtime normalization. */
  readonly normalizedToUnitSquare: boolean;
  readonly supportsTiling: boolean;
  readonly supportsDecals: boolean;
  readonly notes: string;
}

export interface GarmentAssetMetrics {
  readonly sha256: string;
  readonly fileSizeBytes: number;
  readonly meshCount: number;
  readonly vertexCount: number;
  readonly triangleCount: number;
  readonly rawBoundsMin: Vec3Tuple;
  readonly rawBoundsMax: Vec3Tuple;
}

export interface GarmentRegistryRecord {
  readonly id: string;
  readonly type: GarmentType;
  readonly modelAssetId: string;
  readonly license: GarmentLicenseMetadata;
  readonly scale: Vec3Tuple;
  readonly orientation: Vec3Tuple;
  readonly regionMeshMap: Readonly<Partial<Record<GarmentRegionId, readonly string[]>>>;
  readonly materialSlots: readonly GarmentMaterialSlot[];
  readonly printAnchors: readonly PrintAnchorDefinition[];
  readonly supportedViews: readonly GarmentViewSide[];
  readonly uvCapabilities: GarmentUvCapabilities;
  readonly metrics: GarmentAssetMetrics;
}

export type GarmentRegistryValidationErrorCode =
  | 'INVALID_LICENSE'
  | 'INVALID_SCALE'
  | 'INVALID_ORIENTATION'
  | 'MISSING_REQUIRED_REGION'
  | 'MISSING_REQUIRED_MESH'
  | 'MISSING_UVS'
  | 'MISSING_PRINT_ANCHORS'
  | 'MISSING_SUPPORTED_VIEWS'
  | 'INVALID_ASSET_SIZE';

export interface GarmentRegistryValidationIssue {
  readonly code: GarmentRegistryValidationErrorCode;
  readonly field: string;
  readonly message: string;
}

export interface GarmentRegistryValidationResult {
  readonly valid: boolean;
  readonly errors: readonly GarmentRegistryValidationIssue[];
  readonly supportedRegions: readonly GarmentRegionId[];
  readonly unavailableRegions: readonly GarmentRegionId[];
}

export type RegionResolutionResult =
  | {
      readonly supported: true;
      readonly regionId: GarmentRegionId;
      readonly meshNames: readonly string[];
      readonly materialSlotIndices: readonly number[];
    }
  | {
      readonly supported: false;
      readonly regionId: GarmentRegionId;
      readonly reasonCode: 'REGION_UNMAPPED' | 'REGION_MESH_MISSING';
      readonly explanation: string;
    };
