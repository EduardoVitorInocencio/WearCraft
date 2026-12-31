import * as THREE from 'three';

import {
  getCatalogMaterial,
  type CatalogMaterialId,
  type FabricWeaveKind,
} from '../../features/customization/materialCatalog.ts';
import type { EffectivePbrProperties } from '../../features/customization/pbrCustomization.ts';
import {
  MVP_TSHIRT_REGION_IDS,
  type GarmentRegionId,
  type PreparedGarmentModel,
} from '../models/index.ts';

export interface ProceduralFabricTextureSet {
  readonly albedoMap: THREE.DataTexture;
  readonly normalMap: THREE.DataTexture;
  readonly roughnessMap: THREE.DataTexture;
  readonly bumpMap: THREE.DataTexture;
}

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

/**
 * `t_shirt.glb` UVs are authored in millimeter-scale garment pattern coordinates (~512×750mm).
 * Normalizing texture repeat by this scale factor keeps weave tiles at a realistic ~6–10mm
 * macro fabric scale instead of aliasing into sub-pixel flat gray.
 */
const MILLIMETER_UV_REFERENCE_SPAN = 512;
const TEXTURE_SIZE = 128;

const cachedTextureSets = new Map<FabricWeaveKind, ProceduralFabricTextureSet>();

function sampleWeaveHeight(weaveKind: FabricWeaveKind, x: number, y: number, size: number): number {
  const u = (x / size) * Math.PI * 2;
  const v = (y / size) * Math.PI * 2;
  // Deterministic yarn micro-grain hash for organic cotton/knit surface roughness
  const grain =
    Math.sin(x * 12.9898 + y * 78.233) * 0.04 + Math.cos(x * 39.346 + y * 11.135) * 0.035;

  if (weaveKind === 'jersey') {
    // Organic cotton jersey interlocking V-knit loops + tactile slub yarn roughness
    const cols = 6;
    const rows = 8;
    const wale = Math.sin(u * cols);
    const course = Math.sin(v * rows + Math.abs(wale) * 1.6);
    const slub = Math.sin(v * 3 + Math.sin(u * 2) * 0.5) * 0.08;
    return 0.5 + 0.22 * wale + 0.2 * course + slub + grain;
  }

  if (weaveKind === 'ribbed') {
    // Bold 2x2 sculpted vertical ribbed channels with deep shadowed valleys & horizontal knit loops
    const ribWave = Math.sin(u * 4);
    const ribRidge = Math.sign(ribWave) * Math.pow(Math.abs(ribWave), 0.55);
    const stitchLoop = Math.sin(v * 14 + ribWave * 0.9) * 0.16 * (0.55 + 0.45 * ribRidge);
    const microTwist = Math.cos(u * 12 + v * 14) * 0.06;
    return 0.5 + 0.42 * ribRidge + stitchLoop + microTwist + grain;
  }

  // Piqué: deep honeycomb/waffle dimple cells with crisp raised yarn borders
  const cells = 4;
  const diagA = Math.sin((u + v) * cells);
  const diagB = Math.sin((u - v) * cells);
  const rawDiamond = diagA * diagB;
  const sculptedCell = Math.sign(rawDiamond) * Math.pow(Math.abs(rawDiamond), 0.65);
  const pitDetail = Math.cos(u * cells * 2) * Math.cos(v * cells * 2) * 0.18;
  return 0.5 + 0.4 * sculptedCell + pitDetail + grain;
}

function configureRepeatingTexture(
  texture: THREE.DataTexture,
  isColorMap: boolean,
): THREE.DataTexture {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.colorSpace = isColorMap ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a full procedural PBR texture set (`albedoMap`, tangent-space `normalMap`,
 * `roughnessMap`, and `bumpMap`) for Cotton jersey, Ribbed knit, and Piqué fabrics.
 * Pure typed-array `DataTexture` generation works cleanly in browser WebGL and Node/jsdom.
 */
export function createProceduralFabricTextureSet(
  weaveKind: FabricWeaveKind,
): ProceduralFabricTextureSet {
  const existing = cachedTextureSets.get(weaveKind);
  if (existing) {
    return existing;
  }

  const size = TEXTURE_SIZE;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      heights[y * size + x] = Math.max(0, Math.min(1, sampleWeaveHeight(weaveKind, x, y, size)));
    }
  }

  const albedoData = new Uint8Array(size * size * 4);
  const normalData = new Uint8Array(size * size * 4);
  const roughnessData = new Uint8Array(size * size * 4);
  const bumpData = new Uint8Array(size * size * 4);

  const normalStrength = weaveKind === 'ribbed' ? 9.0 : weaveKind === 'pique' ? 8.5 : 4.5;
  const albedoContrast = weaveKind === 'ribbed' ? 72 : weaveKind === 'pique' ? 66 : 34;

  for (let y = 0; y < size; y += 1) {
    const yPrev = (y - 1 + size) % size;
    const yNext = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xPrev = (x - 1 + size) % size;
      const xNext = (x + 1) % size;

      const h = heights[y * size + x];
      const hL = heights[y * size + xPrev];
      const hR = heights[y * size + xNext];
      const hD = heights[yPrev * size + x];
      const hU = heights[yNext * size + x];

      const idx = (y * size + x) * 4;

      // 1. Micro-AO weave shading near white so chosen garment color stays faithful while valleys read darkly
      const albedoVal = Math.max(168, Math.min(255, Math.round(255 - (1 - h) * albedoContrast)));
      albedoData[idx] = albedoVal;
      albedoData[idx + 1] = albedoVal;
      albedoData[idx + 2] = albedoVal;
      albedoData[idx + 3] = 255;

      // 2. Tangent-space normal from central-difference heightfield gradients
      const dx = (hL - hR) * normalStrength;
      const dy = (hD - hU) * normalStrength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      normalData[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;

      // 3. High-matte fabric roughness map: deep valleys fully matte (255), yarn crests textured matte (195)
      const roughVal = Math.max(195, Math.min(255, Math.round(255 - h * 58)));
      roughnessData[idx] = roughVal;
      roughnessData[idx + 1] = roughVal;
      roughnessData[idx + 2] = roughVal;
      roughnessData[idx + 3] = 255;

      // 4. Grayscale height bump map
      const bumpVal = Math.round(h * 255);
      bumpData[idx] = bumpVal;
      bumpData[idx + 1] = bumpVal;
      bumpData[idx + 2] = bumpVal;
      bumpData[idx + 3] = 255;
    }
  }

  const textureSet: ProceduralFabricTextureSet = {
    albedoMap: configureRepeatingTexture(
      new THREE.DataTexture(albedoData, size, size, THREE.RGBAFormat),
      true,
    ),
    normalMap: configureRepeatingTexture(
      new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat),
      false,
    ),
    roughnessMap: configureRepeatingTexture(
      new THREE.DataTexture(roughnessData, size, size, THREE.RGBAFormat),
      false,
    ),
    bumpMap: configureRepeatingTexture(
      new THREE.DataTexture(bumpData, size, size, THREE.RGBAFormat),
      false,
    ),
  };

  cachedTextureSets.set(weaveKind, textureSet);
  return textureSet;
}

/** Returns the primary bump `DataTexture` for a fabric weave kind (backward-compatible helper). */
export function createProceduralFabricTexture(weaveKind: FabricWeaveKind): THREE.DataTexture {
  return createProceduralFabricTextureSet(weaveKind).bumpMap;
}

/** Disposes all cached procedural fabric PBR texture sets cleanly. */
export function disposeProceduralFabricTextures(): number {
  const count = cachedTextureSets.size;
  for (const set of cachedTextureSets.values()) {
    set.albedoMap.dispose();
    set.normalMap.dispose();
    set.roughnessMap.dispose();
    set.bumpMap.dispose();
  }
  cachedTextureSets.clear();
  return count;
}

function resolveUvRepeat(
  model: PreparedGarmentModel,
  baseRepeat: readonly [number, number],
): readonly [number, number] {
  const scale = model.record.uvCapabilities.normalizedToUnitSquare
    ? 1
    : 1 / MILLIMETER_UV_REFERENCE_SPAN;
  return [baseRepeat[0] * scale, baseRepeat[1] * scale];
}

/**
 * Applies catalog fabric PBR properties and UV-scaled weave texture maps (`map`, `normalMap`,
 * `roughnessMap`, `bumpMap`) to each garment region's cloned materials (`P07-T003`, `FR-MATERIAL-001`).
 * Strictly preserves independent `material.color` and `emissive`; if a material ID is unknown
 * or its texture is missing, reports the failure and preserves the committed material.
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

    const fullSet =
      textureProvider === createProceduralFabricTexture
        ? createProceduralFabricTextureSet(entry.weaveKind)
        : null;
    const [repeatU, repeatV] = resolveUvRepeat(model, entry.pbr.repeat);

    bumpTexture.repeat.set(repeatU, repeatV);
    if (fullSet) {
      fullSet.albedoMap.repeat.set(repeatU, repeatV);
      fullSet.normalMap.repeat.set(repeatU, repeatV);
      fullSet.roughnessMap.repeat.set(repeatU, repeatV);
    }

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
        if (fullSet) {
          material.map = fullSet.albedoMap;
          material.normalMap = fullSet.normalMap;
          material.normalScale.set(entry.pbr.normalScale, entry.pbr.normalScale);
          material.roughnessMap = fullSet.roughnessMap;
          material.envMapIntensity = 0.85;
        }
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

/**
 * Applies validated PBR property values (`roughness`, `metalness`, `normalScale`, `opacity`)
 * per garment region to cloned region materials (`P07-T004`, `FR-MATERIAL-002`).
 * Preserves independent color, emissive, and texture map layers.
 */
export function applyGarmentRegionPbr(
  model: PreparedGarmentModel,
  regionPbr: Readonly<Partial<Record<GarmentRegionId, EffectivePbrProperties>>>,
): readonly GarmentRegionId[] {
  const updatedRegions: GarmentRegionId[] = [];

  for (const regionId of MVP_TSHIRT_REGION_IDS) {
    const pbr = regionPbr[regionId];
    if (!pbr) continue;
    const materials = model.regionMaterials[regionId] ?? [];
    if (materials.length === 0) continue;

    let applied = false;
    for (const material of materials) {
      if (
        material instanceof THREE.MeshStandardMaterial ||
        material instanceof THREE.MeshPhysicalMaterial
      ) {
        material.roughness = pbr.roughness;
        material.metalness = pbr.metalness;
        material.bumpScale = Number((pbr.normalScale * 0.025).toFixed(4));
        if (material.normalMap) {
          material.normalScale.set(pbr.normalScale, pbr.normalScale);
        }
        material.opacity = pbr.opacity;
        material.transparent = pbr.opacity < 1;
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
