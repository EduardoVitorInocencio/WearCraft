import * as THREE from 'three';

import {
  getPhysicalTextureAsset,
  type GarmentTexturesState,
  type PhysicalTextureKind,
} from '../../features/customization/textureCustomization.ts';
import type { TextureType } from '../../types/api.ts';
import {
  MVP_TSHIRT_REGION_IDS,
  type GarmentRegionId,
  type PreparedGarmentModel,
} from '../models/index.ts';

const MILLIMETER_UV_REFERENCE_SPAN = 512;
const PHYSICAL_TEXTURE_SIZE = 128;
const BASE_PHYSICAL_TILE_COUNT = 24;

const cachedPhysicalTextures = new Map<string, THREE.DataTexture>();

function samplePhysicalHeight(
  kind: PhysicalTextureKind,
  x: number,
  y: number,
  size: number,
): number {
  const u = (x / size) * Math.PI * 2;
  const v = (y / size) * Math.PI * 2;
  const grain = Math.sin(x * 19.31 + y * 57.17) * 0.05;

  if (kind === 'linen') {
    // Crisp orthogonal warp/weft crosshatch linen threads
    const warp = Math.sin(u * 8);
    const weft = Math.sin(v * 8);
    const overUnder = Math.sin(u * 4) * Math.sin(v * 4);
    return 0.5 + 0.25 * warp + 0.25 * weft + 0.14 * overUnder + grain;
  }

  if (kind === 'twill') {
    // Bold diagonal 45-degree heavy twill ridges
    const diagonal = Math.sin((u + v) * 6);
    const sculpted = Math.sign(diagonal) * Math.pow(Math.abs(diagonal), 0.6);
    const thread = Math.cos((u - v) * 14) * 0.1;
    return 0.5 + 0.4 * sculpted + thread + grain;
  }

  if (kind === 'slub') {
    // Irregular horizontal brushed slub yarns
    const band = Math.sin(v * 10 + Math.sin(u * 2) * 0.8);
    const fine = Math.sin(u * 14) * 0.14;
    return 0.5 + 0.34 * band + fine + grain;
  }

  // Fleece: soft mottled organic terry/fleece nap
  const softA = Math.sin(u * 5 + Math.cos(v * 5)) * 0.25;
  const softB = Math.cos(v * 7 - Math.sin(u * 6)) * 0.22;
  return 0.5 + softA + softB + grain * 1.4;
}

/**
 * Generates or retrieves a procedural physical fabric texture map (`baseColor`, `normal`,
 * or `roughness`) for a given `PhysicalTextureKind`.
 */
export function createPhysicalTextureMap(
  kind: PhysicalTextureKind,
  textureType: TextureType,
): THREE.DataTexture {
  const cacheKey = `${kind}:${textureType}`;
  const existing = cachedPhysicalTextures.get(cacheKey);
  if (existing) {
    return existing;
  }

  const size = PHYSICAL_TEXTURE_SIZE;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      heights[y * size + x] = Math.max(0, Math.min(1, samplePhysicalHeight(kind, x, y, size)));
    }
  }

  const data = new Uint8Array(size * size * 4);
  const normalStrength = kind === 'twill' ? 9.0 : kind === 'linen' ? 7.5 : 6.0;

  for (let y = 0; y < size; y += 1) {
    const yPrev = (y - 1 + size) % size;
    const yNext = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xPrev = (x - 1 + size) % size;
      const xNext = (x + 1) % size;
      const idx = (y * size + x) * 4;
      const h = heights[y * size + x];

      if (textureType === 'baseColor') {
        const shade = Math.max(175, Math.min(255, Math.round(255 - (1 - h) * 68)));
        data[idx] = shade;
        data[idx + 1] = shade;
        data[idx + 2] = shade;
        data[idx + 3] = 255;
      } else if (textureType === 'normal') {
        const dx = (heights[y * size + xPrev] - heights[y * size + xNext]) * normalStrength;
        const dy = (heights[yPrev * size + x] - heights[yNext * size + x]) * normalStrength;
        const dz = 1.0;
        const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
        data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      } else {
        const rough = Math.max(185, Math.min(255, Math.round(255 - h * 65)));
        data[idx] = rough;
        data[idx + 1] = rough;
        data[idx + 2] = rough;
        data[idx + 3] = 255;
      }
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.colorSpace = textureType === 'baseColor' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;

  cachedPhysicalTextures.set(cacheKey, texture);
  return texture;
}

/** Disposes all cached procedural physical textures cleanly. */
export function disposePhysicalTextures(): number {
  const count = cachedPhysicalTextures.size;
  for (const texture of cachedPhysicalTextures.values()) {
    texture.dispose();
  }
  cachedPhysicalTextures.clear();
  return count;
}

/**
 * Applies physical fabric texture overrides (`baseColor`, `normal`, `roughness`) and UV
 * scale/repeat/normalScale transforms per garment region (`P07-T005`, `FR-MATERIAL-001–002`).
 * Preserves independent garment colors, PBR roughness/metalness, and future pattern/print layers.
 */
export function applyGarmentRegionTextures(
  model: PreparedGarmentModel,
  regionTextures: GarmentTexturesState,
): readonly GarmentRegionId[] {
  const updatedRegions: GarmentRegionId[] = [];
  const uvNorm = model.record.uvCapabilities.normalizedToUnitSquare
    ? 1
    : 1 / MILLIMETER_UV_REFERENCE_SPAN;

  for (const regionId of MVP_TSHIRT_REGION_IDS) {
    const config = regionTextures[regionId];
    if (!config) continue;
    const materials = model.regionMaterials[regionId] ?? [];
    if (materials.length === 0) continue;

    let applied = false;
    for (const material of materials) {
      if (!(
        material instanceof THREE.MeshStandardMaterial ||
        material instanceof THREE.MeshPhysicalMaterial
      )) {
        continue;
      }

      if (config.baseColor) {
        const asset = getPhysicalTextureAsset(config.baseColor.assetId);
        if (asset) {
          const map = createPhysicalTextureMap(asset.kind, 'baseColor');
          map.repeat.set(
            (BASE_PHYSICAL_TILE_COUNT * config.baseColor.repeat.u * uvNorm) /
              config.baseColor.scale,
            (BASE_PHYSICAL_TILE_COUNT * config.baseColor.repeat.v * uvNorm) /
              config.baseColor.scale,
          );
          material.map = map;
          applied = true;
        }
      }

      if (config.normal) {
        const asset = getPhysicalTextureAsset(config.normal.assetId);
        if (asset) {
          const normalMap = createPhysicalTextureMap(asset.kind, 'normal');
          normalMap.repeat.set(
            (BASE_PHYSICAL_TILE_COUNT * config.normal.repeat.u * uvNorm) / config.normal.scale,
            (BASE_PHYSICAL_TILE_COUNT * config.normal.repeat.v * uvNorm) / config.normal.scale,
          );
          material.normalMap = normalMap;
          applied = true;
        }
      }

      if (config.roughness) {
        const asset = getPhysicalTextureAsset(config.roughness.assetId);
        if (asset) {
          const roughnessMap = createPhysicalTextureMap(asset.kind, 'roughness');
          roughnessMap.repeat.set(
            (BASE_PHYSICAL_TILE_COUNT * config.roughness.repeat.u * uvNorm) /
              config.roughness.scale,
            (BASE_PHYSICAL_TILE_COUNT * config.roughness.repeat.v * uvNorm) /
              config.roughness.scale,
          );
          material.roughnessMap = roughnessMap;
          applied = true;
        }
      }

      if (config.normalScale !== undefined) {
        material.normalScale.set(config.normalScale, config.normalScale);
        material.bumpScale = Number((config.normalScale * 0.025).toFixed(4));
        applied = true;
      }

      if (applied) {
        material.needsUpdate = true;
      }
    }

    if (applied) {
      updatedRegions.push(regionId);
    }
  }

  return updatedRegions;
}
