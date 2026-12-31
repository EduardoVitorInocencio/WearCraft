import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import { render, screen } from '@testing-library/react';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

import {
  detectWebGLSupport,
  GarmentLoadError,
  GarmentSceneFacade,
  prepareGarmentScene,
  resolveModelAssetUrl,
  TSHIRT_REGISTRY_RECORD,
} from '../../src/rendering/index.ts';

function buildSyntheticTshirtScene(meshNames: readonly string[]): THREE.Group {
  const group = new THREE.Group();
  const sharedBodyCollarMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  const sleevesMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });

  for (const name of meshNames) {
    const geom = new THREE.BoxGeometry(0.4, 0.7, 0.2);
    geom.translate(0, 1.3, 0);
    const isSleeve = name === 'Object_18' || name === 'Object_20';
    const mesh = new THREE.Mesh(geom, isSleeve ? sleevesMat : sharedBodyCollarMat);
    mesh.name = name;
    group.add(mesh);
  }

  return group;
}

const ALL_TSHIRT_MESHES = [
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
] as const;

describe('P06-T003 scene and GLB loading facade', () => {
  it('stages the audited t_shirt.glb asset in public/models and resolves its URL', () => {
    const assetPath = resolve(process.cwd(), 'public/models/t_shirt.glb');
    expect(statSync(assetPath).size).toBe(TSHIRT_REGISTRY_RECORD.metrics.fileSizeBytes);
    expect(resolveModelAssetUrl(TSHIRT_REGISTRY_RECORD)).toBe('/models/t_shirt.glb');
    expect(resolveModelAssetUrl(TSHIRT_REGISTRY_RECORD, '/wearcraft')).toBe(
      '/wearcraft/models/t_shirt.glb',
    );
  });

  it('normalizes geometry, resolves regions, and clones shared materials per region', () => {
    const source = buildSyntheticTshirtScene(ALL_TSHIRT_MESHES);
    const prepared = prepareGarmentScene(source, TSHIRT_REGISTRY_RECORD);

    expect(prepared.validation.valid).toBe(true);
    expect(prepared.regionMeshes.body).toHaveLength(6);
    expect(prepared.regionMeshes.collar).toHaveLength(2);
    expect(prepared.regionMeshes.sleeves).toHaveLength(2);

    // Normalized height ~1.6 centered around origin
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    prepared.boundingBox.getSize(size);
    prepared.boundingBox.getCenter(center);
    expect(size.y).toBeCloseTo(1.6, 2);
    expect(Math.abs(center.y)).toBeLessThan(0.01);

    // Mutating body material must NOT mutate collar material even though both shared slot 0
    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;
    expect(bodyMat).not.toBe(collarMat);
    bodyMat.color.set('#153d32');
    expect(collarMat.color.getHexString()).toBe('ffffff');

    prepared.dispose();
  });

  it('throws structured GarmentLoadError when required body meshes are missing', () => {
    const incomplete = buildSyntheticTshirtScene([
      'Object_6',
      'Object_8',
      'Object_18',
      'Object_20',
    ]);
    let caught: unknown;
    try {
      prepareGarmentScene(incomplete, TSHIRT_REGISTRY_RECORD);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(GarmentLoadError);
    expect((caught as GarmentLoadError).code).toBe('INVALID_MODEL_STRUCTURE');
  });

  it('reports WebGL support accurately without throwing when unavailable', () => {
    const unsupportedDoc = {
      createElement: () => ({ getContext: () => null }),
    } as unknown as Document;
    expect(detectWebGLSupport(unsupportedDoc).supported).toBe(false);

    const webgl2Doc = {
      createElement: () => ({
        getContext: (id: string) => (id === 'webgl2' ? {} : null),
      }),
    } as unknown as Document;
    expect(detectWebGLSupport(webgl2Doc)).toEqual({ supported: true, version: 'webgl2' });
  });

  it('renders visible diagnostics when WebGL is unsupported', () => {
    const onDiagnosticChange = vi.fn();
    render(
      <GarmentSceneFacade
        checkWebGL={() => ({
          supported: false,
          version: null,
          reason: 'WebGL disabled in test browser.',
        })}
        onDiagnosticChange={onDiagnosticChange}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('WebGL disabled in test browser.');
    expect(screen.getByText('WEBGL_UNSUPPORTED')).toBeInTheDocument();
    expect(onDiagnosticChange).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'unsupported-webgl', code: 'WEBGL_UNSUPPORTED' }),
    );
  });
});
