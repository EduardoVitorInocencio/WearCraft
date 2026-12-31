import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  CATALOG_PATTERN_ASSETS,
  executePatternAction,
  findOrphanUploadedPatternAssets,
  INITIAL_GARMENT_PATTERN,
  type PatternAssetRecord,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyGarmentRegionColors,
  applyGarmentRegionMaterials,
  applyGarmentSurfacePattern,
  prepareGarmentScene,
  TSHIRT_REGISTRY_RECORD,
  type GarmentRegistryRecord,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function buildSyntheticTshirtScene(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffffff') });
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

  for (const name of meshNames) {
    const geom = new THREE.BoxGeometry(0.6, 0.8, 0.08);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    group.add(mesh);
  }
  return group;
}

describe('P07-T007 surface pattern customization', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('executes all 5 pattern actions, rejects invalid inputs, and detects orphan uploaded patterns', () => {
    const assetIds = [...CATALOG_PATTERN_ASSETS.map((a) => a.id), 'pattern-upload-1'];

    const missingTarget = executePatternAction(
      INITIAL_GARMENT_PATTERN,
      { type: 'set_pattern_scale', scale: 1.5 },
      assetIds,
    );
    expect(missingTarget.ok).toBe(false);
    if (!missingTarget.ok) expect(missingTarget.code).toBe('NOT_FOUND');

    const badAsset = executePatternAction(
      INITIAL_GARMENT_PATTERN,
      { type: 'set_pattern', assetId: 'unknown-pattern' },
      assetIds,
    );
    expect(badAsset.ok).toBe(false);
    if (!badAsset.ok) expect(badAsset.code).toBe('INVALID_ASSET_ID');

    const setRes = executePatternAction(
      INITIAL_GARMENT_PATTERN,
      { type: 'set_pattern', assetId: 'pattern-upload-1' },
      assetIds,
    );
    expect(setRes.ok).toBe(true);
    expect(setRes.pattern?.assetId).toBe('pattern-upload-1');

    const repeatRes = executePatternAction(
      setRes.pattern,
      { type: 'set_pattern_repeat', repeat: { u: 4, v: 3 } },
      assetIds,
    );
    expect(repeatRes.ok).toBe(true);
    expect(repeatRes.pattern?.repeat).toEqual({ u: 4, v: 3 });

    const badRepeat = executePatternAction(
      repeatRes.pattern,
      { type: 'set_pattern_repeat', repeat: { u: 99, v: 2 } },
      assetIds,
    );
    expect(badRepeat.ok).toBe(false);
    if (!badRepeat.ok) expect(badRepeat.code).toBe('VALUE_OUT_OF_RANGE');

    const scaleRes = executePatternAction(
      repeatRes.pattern,
      { type: 'set_pattern_scale', scale: 1.5 },
      assetIds,
    );
    expect(scaleRes.pattern?.scale).toBe(1.5);

    const rotRes = executePatternAction(
      scaleRes.pattern,
      { type: 'set_pattern_rotation', rotation: 45 },
      assetIds,
    );
    expect(rotRes.pattern?.rotation).toBe(45);

    // Replacing pattern preserves existing repeat/scale/rotation transforms
    const replaced = executePatternAction(
      rotRes.pattern,
      { type: 'set_pattern', assetId: 'pattern-stripes' },
      assetIds,
    );
    expect(replaced.pattern).toEqual({
      assetId: 'pattern-stripes',
      repeat: { u: 4, v: 3 },
      scale: 1.5,
      rotation: 45,
    });

    const uploadedRecords: PatternAssetRecord[] = [
      {
        id: 'pattern-upload-1',
        name: 'custom-tile.png',
        dataUrl: 'data:image/png;base64,AA==',
        mimeType: 'image/png',
        source: 'upload',
      },
    ];
    expect(findOrphanUploadedPatternAssets(uploadedRecords, replaced.pattern)).toEqual([
      'pattern-upload-1',
    ]);

    const removed = executePatternAction(replaced.pattern, { type: 'remove_pattern' }, assetIds);
    expect(removed.ok).toBe(true);
    expect(removed.pattern).toBeNull();
  });

  it('applies repeating full-surface UV pattern while preserving color/PBR and reporting missing UV or image', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);
    applyGarmentRegionMaterials(prepared, {
      body: 'material-cotton',
      collar: 'material-cotton',
      sleeves: 'material-cotton',
    });
    applyGarmentRegionColors(prepared, {
      body: '#B96C52',
      collar: '#153D32',
      sleeves: '#B96C52',
    });

    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    const originalNormalMap = bodyMat.normalMap;
    const originalColorHex = bodyMat.color.getHexString();

    const patternTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    const applied = applyGarmentSurfacePattern(
      prepared,
      {
        assetId: 'pattern-stripes',
        repeat: { u: 4, v: 2 },
        scale: 1,
        rotation: 30,
      },
      patternTex,
    );
    expect(applied.ok).toBe(true);
    expect(patternTex.wrapS).toBe(THREE.RepeatWrapping);
    expect(patternTex.wrapT).toBe(THREE.RepeatWrapping);
    expect(patternTex.repeat.x).toBeCloseTo((2 * 4) / 512, 6);
    expect(patternTex.repeat.y).toBeCloseTo((2 * 2) / 512, 6);
    expect(patternTex.rotation).toBeCloseTo(THREE.MathUtils.degToRad(30), 6);
    expect(bodyMat.map).toBe(patternTex);
    expect(bodyMat.normalMap).toBe(originalNormalMap);
    expect(bodyMat.color.getHexString()).toBe(originalColorHex);

    // Missing image reports limitation cleanly
    const missingImg = applyGarmentSurfacePattern(
      prepared,
      {
        assetId: 'pattern-stripes',
        repeat: { u: 2, v: 2 },
        scale: 1,
        rotation: 0,
      },
      null,
    );
    expect(missingImg.ok).toBe(false);
    if (!missingImg.ok) expect(missingImg.code).toBe('MISSING_PATTERN_IMAGE');

    // Unsupported UV tiling reports limitation without modifying layers
    const noTilingRecord: GarmentRegistryRecord = {
      ...TSHIRT_REGISTRY_RECORD,
      uvCapabilities: {
        ...TSHIRT_REGISTRY_RECORD.uvCapabilities,
        supportsTiling: false,
      },
    };
    const noTilingModel = prepareGarmentScene(buildSyntheticTshirtScene(), noTilingRecord);
    const uvFail = applyGarmentSurfacePattern(
      noTilingModel,
      {
        assetId: 'pattern-stripes',
        repeat: { u: 2, v: 2 },
        scale: 1,
        rotation: 0,
      },
      patternTex,
    );
    expect(uvFail.ok).toBe(false);
    if (!uvFail.ok) expect(uvFail.code).toBe('UNSUPPORTED_UV_MAPPING');

    patternTex.dispose();
    noTilingModel.dispose();
    prepared.dispose();
  });

  it('connects pattern catalog, Undo, removal, print independence, and AI CTA in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-pattern-asset', 'none');

    // Add a localized print first to verify pattern edits preserve decals
    await user.click(screen.getByRole('button', { name: 'Prints' }));
    await user.click(
      within(screen.getByRole('region', { name: 'Prints' })).getByRole('button', {
        name: 'Antigravity',
      }),
    );
    expect(scene).toHaveAttribute('data-prints-count', '1');

    // Apply a surface pattern
    await user.click(screen.getByRole('button', { name: 'Patterns' }));
    const patternsPanel = screen.getByRole('region', { name: 'Patterns' });
    await user.click(within(patternsPanel).getByRole('button', { name: 'Stripes' }));
    expect(scene).toHaveAttribute('data-pattern-asset', 'pattern-stripes');
    expect(scene).toHaveAttribute('data-prints-count', '1');

    // Replace pattern with Checkerboard
    await user.click(within(patternsPanel).getByRole('button', { name: 'Checkerboard' }));
    expect(scene).toHaveAttribute('data-pattern-asset', 'pattern-checker');

    // Undo restores Stripes
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-pattern-asset', 'pattern-stripes');

    // Remove pattern preserves the localized print
    await user.click(within(patternsPanel).getByRole('button', { name: 'Remove pattern' }));
    expect(scene).toHaveAttribute('data-pattern-asset', 'none');
    expect(scene).toHaveAttribute('data-prints-count', '1');

    // Create pattern with AI opens the AI assistant drawer
    await user.click(within(patternsPanel).getByRole('button', { name: 'Create pattern with AI' }));
    expect(screen.getByRole('region', { name: 'AI assistant' })).toBeInTheDocument();
  });
});
