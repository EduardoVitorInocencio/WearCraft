import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { resolveGarmentRegion, validateGarmentRegistryRecord } from './garmentRegistry.ts';
import {
  GARMENT_REGION_IDS,
  type GarmentRegionId,
  type GarmentRegistryRecord,
  type GarmentRegistryValidationResult,
} from './garmentRegistryTypes.ts';

export type GarmentLoadErrorCode = 'ASSET_NOT_FOUND' | 'LOAD_FAILED' | 'INVALID_MODEL_STRUCTURE';

export class GarmentLoadError extends Error {
  readonly code: GarmentLoadErrorCode;
  readonly assetUrl: string;
  readonly details?: string;

  constructor(code: GarmentLoadErrorCode, message: string, assetUrl: string, details?: string) {
    super(message);
    this.name = 'GarmentLoadError';
    this.code = code;
    this.assetUrl = assetUrl;
    this.details = details;
  }
}

export interface PreparedGarmentModel {
  readonly root: THREE.Group;
  readonly record: GarmentRegistryRecord;
  readonly validation: GarmentRegistryValidationResult;
  readonly regionMeshes: Readonly<Partial<Record<GarmentRegionId, readonly THREE.Mesh[]>>>;
  readonly regionMaterials: Readonly<Partial<Record<GarmentRegionId, readonly THREE.Material[]>>>;
  readonly boundingBox: THREE.Box3;
  readonly dispose: () => void;
}

const TARGET_NORMALIZED_HEIGHT = 1.6;

/** Resolves the public URL for a registered garment GLB asset. */
export function resolveModelAssetUrl(record: GarmentRegistryRecord, baseUrl = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}models/${record.modelAssetId}`;
}

function cloneMaterialInstance(
  material: THREE.Material | THREE.Material[],
): THREE.Material | THREE.Material[] {
  if (Array.isArray(material)) {
    return material.map((item) => item.clone());
  }
  return material.clone();
}

function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  if (Array.isArray(material)) {
    for (const item of material) {
      item.dispose();
    }
    return;
  }
  material.dispose();
}

/**
 * Validates, centers, normalizes scale/orientation, resolves business regions,
 * and clones shared source materials per region so runtime edits stay isolated.
 */
export function prepareGarmentScene(
  sourceScene: THREE.Object3D,
  record: GarmentRegistryRecord,
  assetUrl = resolveModelAssetUrl(record),
): PreparedGarmentModel {
  const clonedScene = sourceScene.clone(true);
  clonedScene.updateMatrixWorld(true);

  const meshByName = new Map<string, THREE.Mesh>();
  clonedScene.traverse((node) => {
    if (node instanceof THREE.Mesh && node.name) {
      meshByName.set(node.name, node);
    }
  });

  const availableMeshNames = new Set(meshByName.keys());
  const validation = validateGarmentRegistryRecord(record, availableMeshNames);
  if (!validation.valid) {
    const details = validation.errors.map((issue) => `${issue.code}: ${issue.message}`).join('; ');
    throw new GarmentLoadError(
      'INVALID_MODEL_STRUCTURE',
      `Loaded garment model "${record.modelAssetId}" failed registry validation.`,
      assetUrl,
      details,
    );
  }

  const ownedMaterials = new Set<THREE.Material>();
  const regionMeshes: Partial<Record<GarmentRegionId, THREE.Mesh[]>> = {};
  const regionMaterials: Partial<Record<GarmentRegionId, THREE.Material[]>> = {};

  for (const regionId of GARMENT_REGION_IDS) {
    const resolution = resolveGarmentRegion(record, regionId, availableMeshNames);
    if (!resolution.supported) {
      continue;
    }

    const meshes: THREE.Mesh[] = [];
    const materials: THREE.Material[] = [];

    for (const meshName of resolution.meshNames) {
      const mesh = meshByName.get(meshName);
      if (!mesh) continue;

      // Clone material per mesh/region so shared glTF materials (e.g. body + collar slot 0)
      // never mutate another region during customization.
      const clonedMat = cloneMaterialInstance(mesh.material);
      mesh.material = clonedMat;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      if (Array.isArray(clonedMat)) {
        for (const mat of clonedMat) {
          ownedMaterials.add(mat);
          materials.push(mat);
        }
      } else {
        ownedMaterials.add(clonedMat);
        materials.push(clonedMat);
      }

      meshes.push(mesh);
    }

    regionMeshes[regionId] = meshes;
    regionMaterials[regionId] = materials;
  }

  // Wrap in a normalized studio root centered at the origin with consistent height.
  const root = new THREE.Group();
  root.name = `garment-root:${record.id}`;
  root.add(clonedScene);
  root.updateMatrixWorld(true);

  const initialBox = new THREE.Box3().setFromObject(clonedScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  initialBox.getSize(size);
  initialBox.getCenter(center);

  const uniformScale = size.y > 0 ? TARGET_NORMALIZED_HEIGHT / size.y : 1;
  clonedScene.position.set(
    -center.x * uniformScale,
    -center.y * uniformScale,
    -center.z * uniformScale,
  );
  clonedScene.scale.set(
    uniformScale * record.scale[0],
    uniformScale * record.scale[1],
    uniformScale * record.scale[2],
  );
  root.rotation.set(record.orientation[0], record.orientation[1], record.orientation[2]);
  root.updateMatrixWorld(true);

  const boundingBox = new THREE.Box3().setFromObject(root);

  const dispose = (): void => {
    for (const mat of ownedMaterials) {
      disposeMaterial(mat);
    }
    ownedMaterials.clear();
    clonedScene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
      }
    });
  };

  return {
    root,
    record,
    validation,
    regionMeshes,
    regionMaterials,
    boundingBox,
    dispose,
  };
}

export interface LoadGarmentGlbOptions {
  readonly assetUrl?: string;
  readonly onProgress?: (progress01: number) => void;
  readonly signal?: AbortSignal;
}

/**
 * Loads a registered garment GLB model through Three.js GLTFLoader and returns
 * a validated, normalized `PreparedGarmentModel`. Throws `GarmentLoadError` on failure.
 */
export async function loadGarmentGlb(
  record: GarmentRegistryRecord,
  options: LoadGarmentGlbOptions = {},
): Promise<PreparedGarmentModel> {
  const assetUrl = options.assetUrl ?? resolveModelAssetUrl(record);
  const loader = new GLTFLoader();

  try {
    const gltf = await new Promise<{ scene: THREE.Object3D }>((resolve, reject) => {
      if (options.signal?.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }

      const handleAbort = () => {
        reject(new DOMException('Aborted', 'AbortError'));
      };
      options.signal?.addEventListener('abort', handleAbort, { once: true });

      loader.load(
        assetUrl,
        (loaded) => {
          options.signal?.removeEventListener('abort', handleAbort);
          resolve(loaded);
        },
        (progressEvent) => {
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            options.onProgress?.(Math.min(1, progressEvent.loaded / progressEvent.total));
          }
        },
        (error) => {
          options.signal?.removeEventListener('abort', handleAbort);
          reject(error);
        },
      );
    });

    return prepareGarmentScene(gltf.scene, record, assetUrl);
  } catch (error) {
    if (error instanceof GarmentLoadError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : String(error);
    const isNotFound = /404|not found/i.test(message);
    throw new GarmentLoadError(
      isNotFound ? 'ASSET_NOT_FOUND' : 'LOAD_FAILED',
      isNotFound
        ? `Garment model asset "${record.modelAssetId}" was not found.`
        : `Failed to load garment model "${record.modelAssetId}".`,
      assetUrl,
      message,
    );
  }
}
