import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

import type {
  GarmentPrintLayer,
  PrintAssetRecord,
} from '../../features/customization/printCustomization.ts';
import type { PreparedGarmentModel } from '../models/index.ts';
import { buildLocalizedDecalGroup } from './decalProjection.ts';

const DECAL_CANVAS_SIZE = 512;

/**
 * Rasterizes an image or SVG data URL onto a crisp 512×512 transparent `<canvas>` and wraps it
 * in a `THREE.CanvasTexture`. Avoids Chromium/WebGL quirks with raw SVG `TextureLoader` uploads
 * and preserves aspect ratio for any uploaded PNG/JPEG/WebP artwork.
 */
function loadPrintCanvasTexture(dataUrl: string): Promise<THREE.Texture | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(null);
      return;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';

    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = DECAL_CANVAS_SIZE;
      canvas.height = DECAL_CANVAS_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.clearRect(0, 0, DECAL_CANVAS_SIZE, DECAL_CANVAS_SIZE);

      const srcWidth = image.naturalWidth || image.width || DECAL_CANVAS_SIZE;
      const srcHeight = image.naturalHeight || image.height || DECAL_CANVAS_SIZE;
      const padding = 8;
      const maxDraw = DECAL_CANVAS_SIZE - padding * 2;
      const aspect = srcWidth / Math.max(1, srcHeight);

      let drawW = maxDraw;
      let drawH = maxDraw;
      if (aspect > 1) {
        drawH = maxDraw / aspect;
      } else {
        drawW = maxDraw * aspect;
      }

      const drawX = (DECAL_CANVAS_SIZE - drawW) / 2;
      const drawY = (DECAL_CANVAS_SIZE - drawH) / 2;
      ctx.drawImage(image, drawX, drawY, drawW, drawH);

      const texture = new THREE.CanvasTexture(canvas);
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

export interface GarmentDecalLayerProps {
  readonly model: PreparedGarmentModel;
  readonly prints: readonly GarmentPrintLayer[];
  readonly assetsById: ReadonlyMap<string, PrintAssetRecord>;
}

/**
 * Loads rasterized textures for active localized prints and projects `DecalGeometry` meshes
 * directly onto the curved front/back torso of the 3D T-shirt (`P07-T006`, `FR-PRINT-001`).
 * Cleanly disposes all decal geometries, materials, and loaded textures on change or unmount.
 */
export function GarmentDecalLayer({ model, prints, assetsById }: GarmentDecalLayerProps) {
  const { invalidate } = useThree();
  const [decalGroup, setDecalGroup] = useState<THREE.Group | null>(null);

  const visiblePrints = useMemo(() => prints.filter((p) => p.visible), [prints]);

  useEffect(() => {
    if (visiblePrints.length === 0) {
      invalidate();
      return;
    }

    let cancelled = false;
    const disposers: Array<() => void> = [];
    const loadedTextures: THREE.Texture[] = [];
    const rootGroup = new THREE.Group();
    rootGroup.name = 'garment-decals-root';

    void Promise.all(
      visiblePrints.map(async (print) => {
        const asset = assetsById.get(print.assetId);
        if (!asset) return;

        const texture = await loadPrintCanvasTexture(asset.dataUrl);
        if (!texture) return;

        if (cancelled) {
          texture.dispose();
          return;
        }
        loadedTextures.push(texture);

        const built = buildLocalizedDecalGroup(model, print, texture);
        if (built) {
          rootGroup.add(built.group);
          disposers.push(built.dispose);
        }
      }),
    ).then(() => {
      if (cancelled) {
        for (const dispose of disposers) dispose();
        for (const tex of loadedTextures) tex.dispose();
        return;
      }
      setDecalGroup(rootGroup);
      invalidate();
    });

    return () => {
      cancelled = true;
      for (const dispose of disposers) dispose();
      for (const tex of loadedTextures) tex.dispose();
      setDecalGroup(null);
    };
  }, [assetsById, invalidate, model, visiblePrints]);

  return visiblePrints.length > 0 && decalGroup ? <primitive object={decalGroup} /> : null;
}
