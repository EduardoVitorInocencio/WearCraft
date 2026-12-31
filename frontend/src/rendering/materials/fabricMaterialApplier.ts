import * as THREE from 'three';

import {
  getCatalogMaterial,
  type CatalogMaterialId,
  type FabricWeaveKind,
} from '../../features/customization/materialCatalog.ts';
import {
  MVP_TSHIRT_REGION_IDS,
  type GarmentRegionId,
  type PreparedGarmentModel,
} from '../models/index.ts';

export type FabricTextureProvider = (weaveKind: FabricWeaveKind) => THREE.DataTexture | null;

export interface MaterialApplicationFailure {
  readonly region: GarmentRegionId;
  readonly materialId: string;
  readonly code: 'INVALID_MATERIAL_ID' | 'TEXTURE_UNAVAILABLE';
  readonly message: string;
}

export interface MaterialApplicationResult {
  readonly ok: boolean;
  readonly updatedRegions: readonly GarmentRegionId[];
  readonly failures: readonly MaterialApplicationFailure[];
}

const cachedWeaveTextures = new Map<FabricWeaveKind, THREE.DataTexture>();

/**
 * Generates a deterministic procedural grayscale weave bump DataTexture (64×64 RGBA).
 * Works cleanly in both browser WebGL and headless Node/jsdom without requiring Canvas 2D.
 */
export function createProceduralFabricTexture(weaveKind: FabricWeaveKind): THREE.DataTexture {
  const existing = cachedWeaveTextures.get(weaveKind);
  if (existing) {
    return existing;
  }

  const size = 64;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let height = 128;
      if (weaveKind === 'jersey') {
        // Subtle fine diagonal knit for Cotton
        const wave = Math.sin((x + y) * 0.85) * 18 + Math.cos((x - y) * 0.65) * 12;
        height = Math.round(128 + wave);
      } else if (weaveKind === 'ribbed') {
        // Pronounced vertical ribbing ridges for Ribbed Knit
        const rib = Math.sin((x / size) * Math.PI * 12) * 72;
        const grain = Math.cos(y * 0.9) * 10;
        height = Math.round(128 + rib + grain);
      } else {
        // Honeycomb / waffle micro-grid for Piqué
        const cellX = Math.sin((x / size) * Math.PI * 16);
        const cellY = Math.sin((y / size) * Math.PI * 16);
        height = Math.round(128 + cellX * cellY * 62);
      }

      const clamped = Math.max(0, Math.min(255, height));
      const idx = (y * size + x) * 4;
      data[idx] = clamped;
      data[idx + 1] = clamped;
      data[idx + 2] = clamped;
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  cachedWeaveTextures.set(weaveKind, texture);
  return texture;
}

/** Disposes cached procedural fabric textures cleanly. */
export function disposeProceduralFabricTextures(): number {
  const count = cachedWeaveTextures.size;
  for (const texture of cachedWeaveTextures.values()) {
    texture.dispose();
  }
  cachedWeaveTextures.clear();
  return count;
}

/**
 * Applies catalog fabric PBR properties and weave bump textures to each garment region's
 * cloned materials (`P07-T003`, `FR-MATERIAL-001`).
 * Strictly preserves independent color, emissive, and other layers; if a material ID is
 * unknown or its texture is missing, reports the failure and preserves the committed material.
 */
export function applyGarmentRegionMaterials(
  model: PreparedGarmentModel,
  regionMaterials: Readonly<Partial<Record<GarmentRegionId, CatalogMaterialId | string>>>,
  textureProvider: FabricTextureProvider = createProceduralFabricTexture,
): MaterialApplicationResult {
  const updatedRegions: GarmentRegionId[] = [];
  const failures: MaterialApplicationFailure[] = [];

  for (const regionId of MVP_TSHIRT_REGION_IDS) {
    const materialId = regionMaterials[regionId];
    if (!materialId) continue;

    const entry = getCatalogMaterial(materialId);
    if (!entry) {
      failures.push({
        region: regionId,
        materialId,
        code: 'INVALID_MATERIAL_ID',
        message: `Material "${materialId}" is not in the supported WearCraft catalog.`,
      });
      continue;
    }

    const bumpTexture = textureProvider(entry.weaveKind);
    if (!bumpTexture) {
      failures.push({
        region: regionId,
        materialId,
        code: 'TEXTURE_UNAVAILABLE',
        message: `Fabric texture for "${entry.name}" could not be loaded; previous material preserved.`,
      });
      continue;
    }

    bumpTexture.repeat.set(entry.pbr.repeat[0], entry.pbr.repeat[1]);

    const materials = model.regionMaterials[regionId] ?? [];
    if (materials.length === 0) continue;

    let applied = false;
    for (const material of materials) {
      if (
        material instanceof THREE.MeshStandardMaterial ||
        material instanceof THREE.MeshPhysicalMaterial
      ) {
        material.roughness = entry.pbr.roughness;
        material.metalness = entry.pbr.metalness;
        material.bumpMap = bumpTexture;
        material.bumpScale = entry.pbr.bumpScale;
        material.needsUpdate = true;
        applied = true;
      }
    }

    if (applied) {
      updatedRegions.push(regionId);
    }
  }

  return {
    ok: failures.length === 0,
    updatedRegions,
    failures,
  };
}
