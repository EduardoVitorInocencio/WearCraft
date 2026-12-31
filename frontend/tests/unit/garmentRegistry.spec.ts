import { describe, expect, it } from 'vitest';

import {
  getActiveGarmentRecord,
  listActiveGarmentTypes,
  resolveGarmentRegion,
  TSHIRT_REGISTRY_RECORD,
  validateGarmentRegistryRecord,
  type GarmentRegistryRecord,
} from '../../src/rendering/models/index.ts';

const AUDITED_TSHIRT_MESHES = new Set([
  'Object_6',
  'Object_8',
  'Object_10',
  'Object_11',
  'Object_12',
  'Object_14',
  'Object_15',
  'Object_16',
  'Object_18',
  'Object_20',
]);

describe('P06-T001 licensed T-shirt asset audit and garment registry contract', () => {
  it('exposes only the licensed T-shirt as an active MVP garment and validates all audited metadata', () => {
    expect(listActiveGarmentTypes()).toEqual(['tshirt']);
    const record = getActiveGarmentRecord('tshirt');
    expect(record).toBe(TSHIRT_REGISTRY_RECORD);

    const result = validateGarmentRegistryRecord(record, AUDITED_TSHIRT_MESHES);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.supportedRegions).toEqual(['body', 'collar', 'sleeves']);
    expect(result.unavailableRegions).toEqual(['pocket', 'hem']);

    expect(record.license.spdxId).toBe('CC-BY-4.0');
    expect(record.license.permittedForMvp).toBe(true);
    expect(record.license.attributionRequired).toBe(true);
    expect(record.metrics.fileSizeBytes).toBe(6_786_916);
    expect(record.uvCapabilities.hasTexCoord0).toBe(true);
    expect(record.materialSlots[0]?.requiresInstanceCloning).toBe(true);
  });

  it('resolves supported business regions strictly via the registry record', () => {
    const body = resolveGarmentRegion(TSHIRT_REGISTRY_RECORD, 'body', AUDITED_TSHIRT_MESHES);
    expect(body).toEqual({
      supported: true,
      regionId: 'body',
      meshNames: ['Object_10', 'Object_11', 'Object_12', 'Object_14', 'Object_15', 'Object_16'],
      materialSlotIndices: [0],
    });

    const collar = resolveGarmentRegion(TSHIRT_REGISTRY_RECORD, 'collar', AUDITED_TSHIRT_MESHES);
    expect(collar).toEqual({
      supported: true,
      regionId: 'collar',
      meshNames: ['Object_6', 'Object_8'],
      materialSlotIndices: [0],
    });

    const sleeves = resolveGarmentRegion(TSHIRT_REGISTRY_RECORD, 'sleeves', AUDITED_TSHIRT_MESHES);
    expect(sleeves).toEqual({
      supported: true,
      regionId: 'sleeves',
      meshNames: ['Object_18', 'Object_20'],
      materialSlotIndices: [1],
    });
  });

  it('marks unmapped or mesh-missing optional regions unavailable without affecting other regions', () => {
    const pocket = resolveGarmentRegion(TSHIRT_REGISTRY_RECORD, 'pocket', AUDITED_TSHIRT_MESHES);
    expect(pocket.supported).toBe(false);
    if (!pocket.supported) {
      expect(pocket.reasonCode).toBe('REGION_UNMAPPED');
      expect(pocket.explanation).toContain('pocket');
    }

    const meshesWithoutCollar = new Set(
      [...AUDITED_TSHIRT_MESHES].filter((name) => name !== 'Object_6'),
    );
    const collar = resolveGarmentRegion(TSHIRT_REGISTRY_RECORD, 'collar', meshesWithoutCollar);
    expect(collar.supported).toBe(false);
    if (!collar.supported) {
      expect(collar.reasonCode).toBe('REGION_MESH_MISSING');
      expect(collar.explanation).toContain('Object_6');
    }

    // Body and sleeves remain completely unaffected when collar is absent
    const validation = validateGarmentRegistryRecord(TSHIRT_REGISTRY_RECORD, meshesWithoutCollar);
    expect(validation.valid).toBe(true);
    expect(validation.supportedRegions).toEqual(['body', 'sleeves']);
    expect(validation.unavailableRegions).toEqual(['collar', 'pocket', 'hem']);
  });

  it('rejects records with missing license, invalid transforms, missing required mappings, or missing UVs', () => {
    const brokenRecord: GarmentRegistryRecord = {
      ...TSHIRT_REGISTRY_RECORD,
      license: {
        ...TSHIRT_REGISTRY_RECORD.license,
        permittedForMvp: false,
      },
      scale: [0, 1, 1],
      orientation: [Number.NaN, 0, 0],
      regionMeshMap: {
        collar: ['Object_6', 'Object_8'],
      },
      printAnchors: [],
      supportedViews: [],
      uvCapabilities: {
        ...TSHIRT_REGISTRY_RECORD.uvCapabilities,
        hasTexCoord0: false,
      },
      metrics: {
        ...TSHIRT_REGISTRY_RECORD.metrics,
        fileSizeBytes: 0,
      },
    };

    const result = validateGarmentRegistryRecord(brokenRecord, AUDITED_TSHIRT_MESHES);
    expect(result.valid).toBe(false);
    const codes = result.errors.map((issue) => issue.code);
    expect(codes).toEqual(
      expect.arrayContaining([
        'INVALID_LICENSE',
        'INVALID_SCALE',
        'INVALID_ORIENTATION',
        'MISSING_REQUIRED_REGION',
        'MISSING_UVS',
        'MISSING_PRINT_ANCHORS',
        'MISSING_SUPPORTED_VIEWS',
        'INVALID_ASSET_SIZE',
      ]),
    );
  });

  it('rejects a record when a required body mesh is missing from the loaded asset', () => {
    const meshesMissingBody = new Set(
      [...AUDITED_TSHIRT_MESHES].filter((name) => name !== 'Object_10'),
    );
    const result = validateGarmentRegistryRecord(TSHIRT_REGISTRY_RECORD, meshesMissingBody);
    expect(result.valid).toBe(false);
    expect(result.errors.map((e) => e.code)).toContain('MISSING_REQUIRED_MESH');
  });
});
