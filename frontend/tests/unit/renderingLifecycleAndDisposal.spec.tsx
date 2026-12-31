import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

import {
  captureCanvasPngDataUrl,
  classifySceneError,
  createResourceDisposalRegistry,
  disposeMaterialWithTextures,
  disposeObject3DResources,
  prepareGarmentScene,
  TSHIRT_REGISTRY_RECORD,
} from '../../src/rendering/index.ts';

describe('P06-T006 loading states, error diagnostics, resource disposal, and PNG capture', () => {
  it('classifies every rendering failure state distinctly', () => {
    expect(classifySceneError('ASSET_NOT_FOUND')).toBe('missing-asset');
    expect(classifySceneError('LOAD_FAILED')).toBe('load-failure');
    expect(classifySceneError('INVALID_MODEL_STRUCTURE')).toBe('load-failure');
    expect(classifySceneError('WEBGL_UNSUPPORTED')).toBe('unsupported-webgl');
    expect(classifySceneError('RENDER_FAILURE')).toBe('render-failure');
    expect(classifySceneError('WEBGL_CONTEXT_LOST')).toBe('render-failure');
  });

  it('disposes geometries, materials, and bound PBR textures without double-disposing shared textures', () => {
    const sharedTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    const normalTex = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    const sharedDispose = vi.spyOn(sharedTex, 'dispose');
    const normalDispose = vi.spyOn(normalTex, 'dispose');

    const matA = new THREE.MeshStandardMaterial({ map: sharedTex, normalMap: normalTex });
    const matB = new THREE.MeshStandardMaterial({ map: sharedTex });
    const matADispose = vi.spyOn(matA, 'dispose');
    const matBDispose = vi.spyOn(matB, 'dispose');

    const geomA = new THREE.BoxGeometry(1, 1, 1);
    const geomB = new THREE.BoxGeometry(1, 1, 1);
    const geomADispose = vi.spyOn(geomA, 'dispose');
    const geomBDispose = vi.spyOn(geomB, 'dispose');

    const root = new THREE.Group();
    root.add(new THREE.Mesh(geomA, matA));
    root.add(new THREE.Mesh(geomB, matB));

    const summary = disposeObject3DResources(root);
    expect(summary).toEqual({ geometries: 2, materials: 2, textures: 2 });
    expect(geomADispose).toHaveBeenCalledTimes(1);
    expect(geomBDispose).toHaveBeenCalledTimes(1);
    expect(matADispose).toHaveBeenCalledTimes(1);
    expect(matBDispose).toHaveBeenCalledTimes(1);
    expect(sharedDispose).toHaveBeenCalledTimes(1);
    expect(normalDispose).toHaveBeenCalledTimes(1);
  });

  it('tracks and disposes replaced resources across repeated mount/change cycles with zero leaks', () => {
    const registry = createResourceDisposalRegistry();

    for (let cycle = 0; cycle < 5; cycle += 1) {
      const first = registry.track({ dispose: vi.fn() });
      const second = registry.replace(first, { dispose: vi.fn() });
      expect(first.dispose).toHaveBeenCalledTimes(1);
      expect(registry.getActiveCount()).toBe(1);
      registry.disposeOne(second);
      expect(second.dispose).toHaveBeenCalledTimes(1);
      expect(registry.getActiveCount()).toBe(0);
    }

    const leftoverA = registry.track({ dispose: vi.fn() });
    const leftoverB = registry.track({ dispose: vi.fn() });
    expect(registry.getActiveCount()).toBe(2);
    expect(registry.disposeAll()).toBe(2);
    expect(leftoverA.dispose).toHaveBeenCalledTimes(1);
    expect(leftoverB.dispose).toHaveBeenCalledTimes(1);
    expect(registry.getActiveCount()).toBe(0);
  });

  it('disposes prepared garment models cleanly across repeated prepare/dispose cycles', () => {
    const meshNames = [
      'Object_6',
      'Object_8',
      'Object_10',
      'Object_11',
      'Object_12',
      'Object_14',
      'Object_15',
      'Object_16',
      'Object_18',
      'Object_20',
    ];

    for (let i = 0; i < 3; i += 1) {
      const group = new THREE.Group();
      const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const mat = new THREE.MeshStandardMaterial({ map: tex });
      for (const name of meshNames) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.2), mat);
        mesh.name = name;
        group.add(mesh);
      }

      const prepared = prepareGarmentScene(group, TSHIRT_REGISTRY_RECORD);
      expect(() => prepared.dispose()).not.toThrow();
      disposeMaterialWithTextures(mat);
    }
  });

  it('captures PNG data URLs from a canvas and degrades safely on error', () => {
    const okCanvas = {
      toDataURL: (type: string) => (type === 'image/png' ? 'data:image/png;base64,AAAA' : ''),
    } as unknown as HTMLCanvasElement;
    expect(captureCanvasPngDataUrl(okCanvas)).toBe('data:image/png;base64,AAAA');

    const failingCanvas = {
      toDataURL: () => {
        throw new Error('SecurityError');
      },
    } as unknown as HTMLCanvasElement;
    expect(captureCanvasPngDataUrl(failingCanvas)).toBeNull();
    expect(captureCanvasPngDataUrl(null)).toBeNull();
  });
});
