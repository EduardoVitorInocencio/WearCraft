import * as THREE from 'three';

export interface DisposableResource {
  dispose(): void;
}

export interface DisposalSummary {
  readonly geometries: number;
  readonly materials: number;
  readonly textures: number;
}

const MATERIAL_TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'bumpMap',
  'alphaMap',
  'emissiveMap',
  'envMap',
] as const;

/**
 * Disposes a Three.js material and any textures bound to its standard PBR map slots.
 * Safe against shared/duplicate texture references via a `visited` set.
 */
export function disposeMaterialWithTextures(
  material: THREE.Material | THREE.Material[],
  visitedTextures: Set<THREE.Texture> = new Set(),
): { readonly materials: number; readonly textures: number } {
  const list = Array.isArray(material) ? material : [material];
  let textureCount = 0;

  for (const item of list) {
    const record = item as unknown as Record<string, unknown>;
    for (const key of MATERIAL_TEXTURE_KEYS) {
      const candidate = record[key];
      if (candidate instanceof THREE.Texture && !visitedTextures.has(candidate)) {
        visitedTextures.add(candidate);
        candidate.dispose();
        textureCount += 1;
      }
    }
    item.dispose();
  }

  return { materials: list.length, textures: textureCount };
}

/**
 * Traverses an Object3D subtree and disposes all geometries, materials, and bound textures.
 */
export function disposeObject3DResources(root: THREE.Object3D): DisposalSummary {
  const visitedGeometries = new Set<THREE.BufferGeometry>();
  const visitedMaterials = new Set<THREE.Material>();
  const visitedTextures = new Set<THREE.Texture>();
  let textureCount = 0;

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;

    if (node.geometry && !visitedGeometries.has(node.geometry)) {
      visitedGeometries.add(node.geometry);
      node.geometry.dispose();
    }

    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of materials) {
      if (mat && !visitedMaterials.has(mat)) {
        visitedMaterials.add(mat);
        const result = disposeMaterialWithTextures(mat, visitedTextures);
        textureCount += result.textures;
      }
    }
  });

  return {
    geometries: visitedGeometries.size,
    materials: visitedMaterials.size,
    textures: textureCount,
  };
}

export interface ResourceDisposalRegistry {
  readonly track: <T extends DisposableResource>(resource: T) => T;
  readonly replace: <T extends DisposableResource>(
    previous: DisposableResource | null | undefined,
    next: T,
  ) => T;
  readonly disposeOne: (resource: DisposableResource | null | undefined) => void;
  readonly disposeAll: () => number;
  readonly getActiveCount: () => number;
}

/**
 * Deterministic registry that tracks GPU resources (geometries, textures, materials,
 * controls, render targets) across mount/change/unmount cycles so zero stale resources leak.
 */
export function createResourceDisposalRegistry(): ResourceDisposalRegistry {
  const active = new Set<DisposableResource>();

  function disposeOne(resource: DisposableResource | null | undefined): void {
    if (!resource) return;
    if (active.has(resource)) {
      active.delete(resource);
      resource.dispose();
    }
  }

  return {
    track: <T extends DisposableResource>(resource: T): T => {
      active.add(resource);
      return resource;
    },
    replace: <T extends DisposableResource>(
      previous: DisposableResource | null | undefined,
      next: T,
    ): T => {
      disposeOne(previous);
      active.add(next);
      return next;
    },
    disposeOne,
    disposeAll: () => {
      const count = active.size;
      for (const resource of active) {
        resource.dispose();
      }
      active.clear();
      return count;
    },
    getActiveCount: () => active.size,
  };
}

/**
 * Captures the current WebGL canvas as a PNG data URL (`FR-EXPORT-001`).
 * Returns `null` safely if the canvas is unavailable or capture fails.
 */
export function captureCanvasPngDataUrl(canvas: HTMLCanvasElement | null): string | null {
  if (!canvas || typeof canvas.toDataURL !== 'function') {
    return null;
  }
  try {
    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl.startsWith('data:image/png') ? dataUrl : null;
  } catch {
    return null;
  }
}
