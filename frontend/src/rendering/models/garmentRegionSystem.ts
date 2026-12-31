import * as THREE from 'three';

import { resolveGarmentRegion } from './garmentRegistry.ts';
import {
  GARMENT_REGION_IDS,
  type GarmentRegionId,
  type GarmentRegistryRecord,
  type GarmentViewSide,
} from './garmentRegistryTypes.ts';
import type { PreparedGarmentModel } from './glbLoader.ts';

export interface GarmentRegionDescriptor {
  readonly id: GarmentRegionId;
  readonly supported: boolean;
  readonly meshNames: readonly string[];
  readonly visibleOnViews: readonly GarmentViewSide[];
  readonly unavailableReason?: string;
}

export type RegionSelectionResult =
  | { readonly ok: true; readonly selectedRegion: GarmentRegionId | null }
  | {
      readonly ok: false;
      readonly selectedRegion: GarmentRegionId | null;
      readonly code: 'REGION_UNAVAILABLE';
      readonly message: string;
    };

const REGION_HIGHLIGHT_HEX = 0xc5a880;
const REGION_HIGHLIGHT_INTENSITY = 0.22;

/** Primary MVP T-shirt regions exposed in the studio region selector (`P07-T001`). */
export const MVP_TSHIRT_REGION_IDS = [
  'body',
  'collar',
  'sleeves',
] as const satisfies readonly GarmentRegionId[];

/**
 * Builds the complete, deterministic catalog of canonical garment regions (`body`, `collar`,
 * `sleeves`) for a registered garment asset. Absent or unmapped regions remain present in the
 * catalog with `supported: false` and an explicit explanation so the UI can disable them
 * rather than silently targeting another region (`FR-GARMENT-001`).
 */
export function buildGarmentRegionCatalog(
  record: GarmentRegistryRecord,
  availableMeshNames?: ReadonlySet<string>,
  regionIds: readonly GarmentRegionId[] = MVP_TSHIRT_REGION_IDS,
): readonly GarmentRegionDescriptor[] {
  return regionIds.map((regionId) => {
    const resolution = resolveGarmentRegion(record, regionId, availableMeshNames);
    if (!resolution.supported) {
      return {
        id: regionId,
        supported: false,
        meshNames: [],
        visibleOnViews: [],
        unavailableReason: resolution.explanation,
      };
    }

    return {
      id: regionId,
      supported: true,
      meshNames: resolution.meshNames,
      visibleOnViews: record.supportedViews,
    };
  });
}

/**
 * Maps a model-specific Three.js mesh name back to its stable business region identifier.
 * Returns `null` for unmapped or auxiliary meshes.
 */
export function resolveRegionForMeshName(
  record: GarmentRegistryRecord,
  meshName: string,
): GarmentRegionId | null {
  if (!meshName) return null;
  for (const regionId of GARMENT_REGION_IDS) {
    const mapped = record.regionMeshMap[regionId];
    if (mapped && mapped.includes(meshName)) {
      return regionId;
    }
  }
  return null;
}

/**
 * Validates a region selection request against the garment's resolved region catalog.
 * Rejects absent/unsupported regions without mutating the current selection.
 */
export function selectGarmentRegion(
  catalog: readonly GarmentRegionDescriptor[],
  requestedRegion: GarmentRegionId | null,
  currentSelection: GarmentRegionId | null = null,
): RegionSelectionResult {
  if (requestedRegion === null) {
    return { ok: true, selectedRegion: null };
  }

  const descriptor = catalog.find((entry) => entry.id === requestedRegion);
  if (!descriptor || !descriptor.supported) {
    return {
      ok: false,
      selectedRegion: currentSelection,
      code: 'REGION_UNAVAILABLE',
      message:
        descriptor?.unavailableReason ??
        `Region "${requestedRegion}" is not available on this garment model.`,
    };
  }

  return { ok: true, selectedRegion: requestedRegion };
}

function setMaterialSelectionHighlight(material: THREE.Material, highlighted: boolean): void {
  if (
    material instanceof THREE.MeshStandardMaterial ||
    material instanceof THREE.MeshPhysicalMaterial
  ) {
    if (highlighted) {
      material.emissive.setHex(REGION_HIGHLIGHT_HEX);
      material.emissiveIntensity = REGION_HIGHLIGHT_INTENSITY;
    } else {
      material.emissive.setHex(0x000000);
      material.emissiveIntensity = 0;
    }
    material.needsUpdate = true;
  }
}

/**
 * Applies a non-destructive emissive selection highlight to the selected garment region's
 * cloned materials and clears highlights on all other regions.
 * Never alters base material color or silently targets another region if `selectedRegion`
 * is absent from `model.regionMaterials`.
 */
export function applyRegionSelectionHighlight(
  model: PreparedGarmentModel,
  selectedRegion: GarmentRegionId | null,
): { readonly highlightedRegion: GarmentRegionId | null; readonly highlightedMeshCount: number } {
  let highlightedMeshCount = 0;
  let highlightedRegion: GarmentRegionId | null = null;

  for (const regionId of GARMENT_REGION_IDS) {
    const materials = model.regionMaterials[regionId] ?? [];
    const isTarget = selectedRegion !== null && regionId === selectedRegion && materials.length > 0;
    for (const material of materials) {
      setMaterialSelectionHighlight(material, isTarget);
    }
    if (isTarget) {
      highlightedRegion = regionId;
      highlightedMeshCount = (model.regionMeshes[regionId] ?? []).length;
    }
  }

  return { highlightedRegion, highlightedMeshCount };
}

/**
 * Applies validated HEX colors per garment region to cloned region materials (`P07-T002`, `FR-COLOR-001`).
 * Preserves unrelated PBR properties (roughness, metalness, maps, emissive) and never silently
 * mutates another region when a target region is absent from `model.regionMaterials`.
 */
export function applyGarmentRegionColors(
  model: PreparedGarmentModel,
  regionColors: Readonly<Partial<Record<GarmentRegionId, string>>>,
): readonly GarmentRegionId[] {
  const updatedRegions: GarmentRegionId[] = [];

  for (const regionId of MVP_TSHIRT_REGION_IDS) {
    const hex = regionColors[regionId];
    if (!hex) continue;
    const materials = model.regionMaterials[regionId] ?? [];
    if (materials.length === 0) continue;

    let applied = false;
    for (const material of materials) {
      if (
        material instanceof THREE.MeshStandardMaterial ||
        material instanceof THREE.MeshPhysicalMaterial
      ) {
        material.color.set(hex);
        material.needsUpdate = true;
        applied = true;
      }
    }
    if (applied) {
      updatedRegions.push(regionId);
    }
  }

  return updatedRegions;
}
