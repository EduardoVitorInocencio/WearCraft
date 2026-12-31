import * as THREE from 'three';

import type { GarmentPatternState } from '../../features/customization/patternCustomization.ts';
import {
  MVP_TSHIRT_REGION_IDS,
  type GarmentRegionId,
  type PreparedGarmentModel,
} from '../models/index.ts';

const MILLIMETER_UV_REFERENCE_SPAN = 512;
const PATTERN_CANVAS_SIZE = 512;
const BASE_PATTERN_TILE_COUNT = 2;

export type PatternRenderLimitationCode = 'UNSUPPORTED_UV_MAPPING' | 'MISSING_PATTERN_IMAGE';

export type PatternApplyResult =
  | { readonly ok: true; readonly updatedRegions: readonly GarmentRegionId[] }
  | {
      readonly ok: false;
      readonly code: PatternRenderLimitationCode;
      readonly message: string;
    };

/**
 * Verifies that the active garment model supports UV tiling for full-surface patterns.
 * Missing UVs or disabled tiling reports a clear limitation without modifying other layers.
 */
export function validatePatternUvSupport(
  model: PreparedGarmentModel,
):
  | { readonly ok: true }
  | { readonly ok: false; readonly code: 'UNSUPPORTED_UV_MAPPING'; readonly message: string } {
  if (!model.record.uvCapabilities.hasTexCoord0 || !model.record.uvCapabilities.supportsTiling) {
    return {
      ok: false,
      code: 'UNSUPPORTED_UV_MAPPING',
      message: `Garment "${model.record.id}" does not support full-surface UV pattern tiling.`,
    };
  }
  return { ok: true };
}

/**
 * Rasterizes a seamless pattern image or SVG data URL onto a `512×512` `THREE.CanvasTexture`
 * configured with `RepeatWrapping` for crisp full-surface tiling across all browsers.
 */
export function loadPatternCanvasTexture(dataUrl: string): Promise<THREE.Texture | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(null);
      return;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';

    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = PATTERN_CANVAS_SIZE;
      canvas.height = PATTERN_CANVAS_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.clearRect(0, 0, PATTERN_CANVAS_SIZE, PATTERN_CANVAS_SIZE);
      ctx.drawImage(image, 0, 0, PATTERN_CANVAS_SIZE, PATTERN_CANVAS_SIZE);

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;
      resolve(texture);
    };

    image.onerror = () => {
      resolve(null);
    };

    image.src = dataUrl;
  });
}

/**
 * Applies a repeating full-surface pattern texture onto the garment's UV-mapped materials
 * (`P07-T007`, `FR-PATTERN-001`) using millimeter-UV normalization where required.
 * Layer order preserved: physical fabric/PBR (`normalMap`, `roughnessMap`, `bumpMap`, `color`)
 * remains intact, while localized decals project independently on top.
 */
export function applyGarmentSurfacePattern(
  model: PreparedGarmentModel,
  pattern: GarmentPatternState,
  texture: THREE.Texture | null,
): PatternApplyResult {
  const uvCheck = validatePatternUvSupport(model);
  if (!uvCheck.ok) {
    return uvCheck;
  }

  if (!texture) {
    return {
      ok: false,
      code: 'MISSING_PATTERN_IMAGE',
      message: `Pattern image for asset "${pattern.assetId}" is missing or failed to load.`,
    };
  }

  const uvNorm = model.record.uvCapabilities.normalizedToUnitSquare
    ? 1
    : 1 / MILLIMETER_UV_REFERENCE_SPAN;

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.center.set(0.5, 0.5);
  texture.repeat.set(
    (BASE_PATTERN_TILE_COUNT * pattern.repeat.u * uvNorm) / pattern.scale,
    (BASE_PATTERN_TILE_COUNT * pattern.repeat.v * uvNorm) / pattern.scale,
  );
  texture.rotation = THREE.MathUtils.degToRad(pattern.rotation);
  texture.needsUpdate = true;

  const updatedRegions: GarmentRegionId[] = [];
  for (const regionId of MVP_TSHIRT_REGION_IDS) {
    const materials = model.regionMaterials[regionId] ?? [];
    if (materials.length === 0) continue;

    let applied = false;
    for (const material of materials) {
      if (
        material instanceof THREE.MeshStandardMaterial ||
        material instanceof THREE.MeshPhysicalMaterial
      ) {
        material.map = texture;
        material.needsUpdate = true;
        applied = true;
      }
    }
    if (applied) {
      updatedRegions.push(regionId);
    }
  }

  return { ok: true, updatedRegions };
}
