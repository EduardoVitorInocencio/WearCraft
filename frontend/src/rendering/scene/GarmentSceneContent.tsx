import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import type * as THREE from 'three';

import type { EffectivePbrProperties } from '../../features/customization/pbrCustomization.ts';
import type {
  GarmentPatternState,
  PatternAssetRecord,
} from '../../features/customization/patternCustomization.ts';
import type {
  GarmentPrintLayer,
  PrintAssetRecord,
} from '../../features/customization/printCustomization.ts';
import type { GarmentTexturesState } from '../../features/customization/textureCustomization.ts';
import {
  GarmentDecalLayer,
  resolvePrintOffsetFromWorldPoint,
  type SurfacePrintHit,
} from '../decals/index.ts';
import { applyGarmentRegionMaterials, applyGarmentRegionPbr } from '../materials/index.ts';
import {
  applyGarmentRegionTextures,
  applyGarmentSurfacePattern,
  loadPatternCanvasTexture,
} from '../textures/index.ts';
import {
  applyGarmentRegionColors,
  applyRegionSelectionHighlight,
  GarmentLoadError,
  loadGarmentGlb,
  resolveRegionForMeshName,
  type GarmentRegionId,
  type GarmentRegistryRecord,
  type LoadGarmentGlbOptions,
  type PreparedGarmentModel,
} from '../models/index.ts';

export type GarmentLoaderFn = (
  record: GarmentRegistryRecord,
  options?: LoadGarmentGlbOptions,
) => Promise<PreparedGarmentModel>;

export interface GarmentSceneContentProps {
  readonly record: GarmentRegistryRecord;
  readonly assetUrl?: string;
  readonly selectedRegion?: GarmentRegionId | null;
  readonly regionColors?: Readonly<Partial<Record<GarmentRegionId, string>>>;
  readonly regionMaterials?: Readonly<Partial<Record<GarmentRegionId, string>>>;
  readonly regionPbr?: Readonly<Partial<Record<GarmentRegionId, EffectivePbrProperties>>>;
  readonly regionTextures?: GarmentTexturesState;
  readonly pattern?: GarmentPatternState | null;
  readonly patternAssets?: readonly PatternAssetRecord[];
  readonly prints?: readonly GarmentPrintLayer[];
  readonly printAssets?: readonly PrintAssetRecord[];
  readonly printPlacementActive?: boolean;
  readonly onPlacePrintAtSurface?: (hit: SurfacePrintHit) => void;
  readonly onSelectRegion?: (region: GarmentRegionId) => void;
  readonly loader?: GarmentLoaderFn;
  readonly onProgress?: (progress01: number) => void;
  readonly onLoaded: (model: PreparedGarmentModel) => void;
  readonly onError: (error: GarmentLoadError) => void;
}

/**
 * Internal R3F scene component that loads the registered garment GLB,
 * renders the normalized root group with neutral baseline lighting, and disposes on unmount.
 * Camera controls belong to P06-T004; studio lighting presets belong to P06-T005.
 */
export function GarmentSceneContent({
  record,
  assetUrl,
  selectedRegion = null,
  regionColors,
  regionMaterials,
  regionPbr,
  regionTextures,
  pattern = null,
  patternAssets = [],
  prints = [],
  printAssets = [],
  printPlacementActive = false,
  onPlacePrintAtSurface,
  onSelectRegion,
  loader = loadGarmentGlb,
  onProgress,
  onLoaded,
  onError,
}: GarmentSceneContentProps) {
  const { invalidate } = useThree();
  const [model, setModel] = useState<PreparedGarmentModel | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let activeModel: PreparedGarmentModel | null = null;
    let cancelled = false;

    void loader(record, {
      assetUrl,
      signal: controller.signal,
      onProgress: (p) => {
        if (!cancelled) onProgress?.(p);
      },
    })
      .then((prepared) => {
        if (cancelled) {
          prepared.dispose();
          return;
        }
        activeModel = prepared;
        setModel(prepared);
        onLoaded(prepared);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const normalizedError =
          error instanceof GarmentLoadError
            ? error
            : new GarmentLoadError(
                'LOAD_FAILED',
                error instanceof Error ? error.message : 'Failed to load garment scene.',
                assetUrl ?? record.modelAssetId,
              );
        onError(normalizedError);
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (activeModel) {
        activeModel.dispose();
        activeModel = null;
      }
      setModel(null);
    };
  }, [assetUrl, loader, onError, onLoaded, onProgress, record]);

  useEffect(() => {
    if (!model || !regionColors) return;
    applyGarmentRegionColors(model, regionColors);
    invalidate();
  }, [invalidate, model, regionColors]);

  const patternAssetsById = useMemo(
    () => new Map(patternAssets.map((asset) => [asset.id, asset])),
    [patternAssets],
  );

  useEffect(() => {
    if (!model || !regionMaterials) return;
    applyGarmentRegionMaterials(model, regionMaterials);
    if (regionPbr) {
      applyGarmentRegionPbr(model, regionPbr);
    }
    if (regionTextures) {
      applyGarmentRegionTextures(model, regionTextures);
    }

    if (!pattern) {
      invalidate();
      return;
    }

    const asset = patternAssetsById.get(pattern.assetId);
    if (!asset) {
      invalidate();
      return;
    }

    let cancelled = false;
    let activePatternTexture: THREE.Texture | null = null;

    void loadPatternCanvasTexture(asset.dataUrl).then((texture) => {
      if (!texture) return;
      if (cancelled) {
        texture.dispose();
        return;
      }
      activePatternTexture = texture;
      applyGarmentSurfacePattern(model, pattern, texture);
      invalidate();
    });

    return () => {
      cancelled = true;
      if (activePatternTexture) {
        activePatternTexture.dispose();
        activePatternTexture = null;
      }
    };
  }, [invalidate, model, pattern, patternAssetsById, regionMaterials, regionPbr, regionTextures]);

  useEffect(() => {
    if (!model) return;
    applyRegionSelectionHighlight(model, selectedRegion);
    invalidate();
  }, [invalidate, model, selectedRegion]);

  const printAssetsById = useMemo(
    () => new Map(printAssets.map((asset) => [asset.id, asset])),
    [printAssets],
  );

  function handleMeshClick(event: ThreeEvent<MouseEvent>): void {
    if (!model || event.delta > 6) return;
    event.stopPropagation();

    if (printPlacementActive && onPlacePrintAtSurface) {
      const hit = resolvePrintOffsetFromWorldPoint(model, event.point, event.object.name);
      onPlacePrintAtSurface(hit);
      return;
    }

    if (!onSelectRegion) return;
    const region = resolveRegionForMeshName(model.record, event.object.name);
    if (region) {
      onSelectRegion(region);
    }
  }

  return model ? (
    <>
      <primitive object={model.root} onClick={handleMeshClick} />
      {prints.length > 0 ? (
        <GarmentDecalLayer model={model} prints={prints} assetsById={printAssetsById} />
      ) : null}
    </>
  ) : null;
}
