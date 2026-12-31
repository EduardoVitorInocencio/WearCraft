import {
  GARMENT_REGION_IDS,
  MVP_GARMENT_TYPES,
  REQUIRED_GARMENT_REGIONS,
  type GarmentRegionId,
  type GarmentRegistryRecord,
  type GarmentRegistryValidationIssue,
  type GarmentRegistryValidationResult,
  type GarmentType,
  type RegionResolutionResult,
  type Vec3Tuple,
} from './garmentRegistryTypes.ts';

/**
 * Audited canonical T-shirt garment registry record (P06-T001, FR-GARMENT-001).
 * Provenance, SHA-256, mesh names, material slots, bounds, and UV findings are verified
 * directly against `t_shirt.glb` and documented in `design/references/T_SHIRT_MODEL.md`.
 */
export const TSHIRT_REGISTRY_RECORD: GarmentRegistryRecord = {
  id: 'tshirt-classic-v1',
  type: 'tshirt',
  modelAssetId: 't_shirt.glb',
  license: {
    spdxId: 'CC-BY-4.0',
    licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
    author: 'funlab117 (https://sketchfab.com/funlab117)',
    title: 'T Shirt',
    sourceUrl: 'https://sketchfab.com/3d-models/t-shirt-c1a3e5eb9b5445f4b7d4be82f1127eba',
    attributionRequired: true,
    permittedForMvp: true,
    userAuthorizationRecorded: true,
  },
  scale: [1, 1, 1],
  orientation: [0, 0, 0],
  regionMeshMap: {
    body: ['Object_10', 'Object_11', 'Object_12', 'Object_14', 'Object_15', 'Object_16'],
    collar: ['Object_6', 'Object_8'],
    sleeves: ['Object_18', 'Object_20'],
  },
  materialSlots: [
    {
      index: 0,
      name: 'Body_FRONT_2664',
      sharedByRegions: ['body', 'collar'],
      requiresInstanceCloning: true,
    },
    {
      index: 1,
      name: 'Sleeves_FRONT_2669',
      sharedByRegions: ['sleeves'],
      requiresInstanceCloning: false,
    },
  ],
  printAnchors: [
    {
      side: 'front',
      targetRegion: 'body',
      position: [0, 0.08, 0.16],
      normal: [0, 0, 1],
      maxSize: [0.28, 0.36],
    },
    {
      side: 'back',
      targetRegion: 'body',
      position: [0, 0.08, -0.15],
      normal: [0, 0, -1],
      maxSize: [0.28, 0.36],
    },
  ],
  supportedViews: ['front', 'back'],
  uvCapabilities: {
    hasTexCoord0: true,
    normalizedToUnitSquare: false,
    supportsTiling: true,
    supportsDecals: true,
    notes:
      'All 10 meshes include finite TEXCOORD_0 in millimeter-scale UV space (~[-256, 256] x [-406, 344]). Full-surface patterns require RepeatWrapping with normalized scale; decals use mesh projection.',
  },
  metrics: {
    sha256: '174D2439C1505A928E189234209A65656646C89C9C6344963C9F5C82B30831F1',
    fileSizeBytes: 6_786_916,
    meshCount: 10,
    vertexCount: 122_543,
    triangleCount: 237_938,
    rawBoundsMin: [-0.327103, 0.936287, -0.149349],
    rawBoundsMax: [0.32585, 1.637911, 0.159736],
  },
};

const ACTIVE_GARMENT_REGISTRY: Readonly<Record<GarmentType, GarmentRegistryRecord>> = {
  tshirt: TSHIRT_REGISTRY_RECORD,
};

function isFinitePositiveVec3(vec: Vec3Tuple): boolean {
  return vec.every((n) => Number.isFinite(n) && n > 0);
}

function isFiniteVec3(vec: Vec3Tuple): boolean {
  return vec.every((n) => Number.isFinite(n));
}

export function listActiveGarmentTypes(): readonly GarmentType[] {
  return MVP_GARMENT_TYPES;
}

export function getActiveGarmentRecord(type: GarmentType = 'tshirt'): GarmentRegistryRecord {
  return ACTIVE_GARMENT_REGISTRY[type];
}

/**
 * Resolves a business garment region strictly through the registry record.
 * Never falls back to another region when a region is unmapped or its meshes are missing.
 */
export function resolveGarmentRegion(
  record: GarmentRegistryRecord,
  regionId: GarmentRegionId,
  availableMeshNames?: ReadonlySet<string>,
): RegionResolutionResult {
  const mappedMeshes = record.regionMeshMap[regionId];
  if (!mappedMeshes || mappedMeshes.length === 0) {
    return {
      supported: false,
      regionId,
      reasonCode: 'REGION_UNMAPPED',
      explanation: `Region "${regionId}" is not available on garment "${record.id}".`,
    };
  }

  if (availableMeshNames) {
    const missingMeshes = mappedMeshes.filter((name) => !availableMeshNames.has(name));
    if (missingMeshes.length > 0) {
      return {
        supported: false,
        regionId,
        reasonCode: 'REGION_MESH_MISSING',
        explanation: `Region "${regionId}" is unavailable because expected mesh(es) are missing: ${missingMeshes.join(', ')}.`,
      };
    }
  }

  const materialSlotIndices = record.materialSlots
    .filter((slot) => slot.sharedByRegions.includes(regionId))
    .map((slot) => slot.index);

  return {
    supported: true,
    regionId,
    meshNames: mappedMeshes,
    materialSlotIndices,
  };
}

/**
 * Validates a garment registry record against P06-T001 acceptance rules.
 * Rejects missing license evidence, invalid transforms, missing required mappings,
 * missing UVs/anchors/views, or invalid asset size; classifies optional regions explicitly.
 */
export function validateGarmentRegistryRecord(
  record: GarmentRegistryRecord,
  availableMeshNames?: ReadonlySet<string>,
): GarmentRegistryValidationResult {
  const errors: GarmentRegistryValidationIssue[] = [];

  if (
    !record.license.spdxId.trim() ||
    !record.license.permittedForMvp ||
    !record.license.author.trim()
  ) {
    errors.push({
      code: 'INVALID_LICENSE',
      field: 'license',
      message: 'Garment asset must include verified SPDX license evidence permitted for the MVP.',
    });
  }

  if (!isFinitePositiveVec3(record.scale)) {
    errors.push({
      code: 'INVALID_SCALE',
      field: 'scale',
      message: 'Garment scale must contain finite positive numbers.',
    });
  }

  if (!isFiniteVec3(record.orientation)) {
    errors.push({
      code: 'INVALID_ORIENTATION',
      field: 'orientation',
      message: 'Garment orientation must contain finite Euler angles.',
    });
  }

  if (!record.uvCapabilities.hasTexCoord0) {
    errors.push({
      code: 'MISSING_UVS',
      field: 'uvCapabilities.hasTexCoord0',
      message: 'Garment model must provide TEXCOORD_0 UVs.',
    });
  }

  if (record.supportedViews.length === 0) {
    errors.push({
      code: 'MISSING_SUPPORTED_VIEWS',
      field: 'supportedViews',
      message: 'Garment record must declare at least one supported view.',
    });
  }

  if (record.printAnchors.length === 0) {
    errors.push({
      code: 'MISSING_PRINT_ANCHORS',
      field: 'printAnchors',
      message: 'Garment record must declare print anchors for supported print sides.',
    });
  }

  if (!Number.isFinite(record.metrics.fileSizeBytes) || record.metrics.fileSizeBytes <= 0) {
    errors.push({
      code: 'INVALID_ASSET_SIZE',
      field: 'metrics.fileSizeBytes',
      message: 'Garment record must include measured positive asset file size.',
    });
  }

  const supportedRegions: GarmentRegionId[] = [];
  const unavailableRegions: GarmentRegionId[] = [];

  for (const regionId of GARMENT_REGION_IDS) {
    const resolution = resolveGarmentRegion(record, regionId, availableMeshNames);
    if (resolution.supported) {
      supportedRegions.push(regionId);
    } else {
      unavailableRegions.push(regionId);
      if ((REQUIRED_GARMENT_REGIONS as readonly string[]).includes(regionId)) {
        errors.push({
          code:
            resolution.reasonCode === 'REGION_MESH_MISSING'
              ? 'MISSING_REQUIRED_MESH'
              : 'MISSING_REQUIRED_REGION',
          field: `regionMeshMap.${regionId}`,
          message: resolution.explanation,
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    supportedRegions,
    unavailableRegions,
  };
}
