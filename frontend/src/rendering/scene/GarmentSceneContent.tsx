import { useEffect, useState } from 'react';

import {
  GarmentLoadError,
  loadGarmentGlb,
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
  readonly loader?: GarmentLoaderFn;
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
  loader = loadGarmentGlb,
  onLoaded,
  onError,
}: GarmentSceneContentProps) {
  const [model, setModel] = useState<PreparedGarmentModel | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let activeModel: PreparedGarmentModel | null = null;
    let cancelled = false;

    void loader(record, { assetUrl, signal: controller.signal })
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
  }, [assetUrl, loader, onError, onLoaded, record]);

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2.5, 3.5, 4]} intensity={1.1} />
      <directionalLight position={[-2.5, 2, -3]} intensity={0.45} />
      {model ? <primitive object={model.root} /> : null}
    </>
  );
}
