import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  executeTextureAction,
  INITIAL_GARMENT_TEXTURES_STATE,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyGarmentRegionColors,
  applyGarmentRegionMaterials,
  applyGarmentRegionTextures,
  disposePhysicalTextures,
  disposeProceduralFabricTextures,
  prepareGarmentScene,
  TSHIRT_REGISTRY_RECORD,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function buildSyntheticTshirtScene(): THREE.Group {
  const group = new THREE.Group();
  const sharedSlot0 = new THREE.MeshStandardMaterial({
    name: 'Body_FRONT_2664',
    color: new THREE.Color('#ffffff'),
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    name: 'Sleeves_FRONT_2664',
    color: new THREE.Color('#ffffff'),
  });

  for (const name of [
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
  ]) {
    const geom = new THREE.BoxGeometry(0.4, 0.4, 0.1);
    const isSleeve = name === 'Object_18' || name === 'Object_20';
    const mesh = new THREE.Mesh(geom, isSleeve ? sleeveMat : sharedSlot0);
    mesh.name = name;
    group.add(mesh);
  }
  return group;
}

describe('P07-T005 physical texture customization', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  afterEach(() => {
    disposePhysicalTextures();
    disposeProceduralFabricTextures();
  });

  it('validates set_texture, set_texture_scale, set_texture_repeat, set_normal_scale, and remove_texture', () => {
    const invalidAsset = executeTextureAction(INITIAL_GARMENT_TEXTURES_STATE, {
      type: 'set_texture',
      region: 'body',
      textureType: 'normal',
      assetId: 'tex-missing',
    });
    expect(invalidAsset.ok).toBe(false);
    if (!invalidAsset.ok) expect(invalidAsset.code).toBe('INVALID_ASSET_ID');

    const setRes = executeTextureAction(INITIAL_GARMENT_TEXTURES_STATE, {
      type: 'set_texture',
      region: 'body',
      textureType: 'normal',
      assetId: 'tex-heavy-twill',
    });
    expect(setRes.ok).toBe(true);
    expect(setRes.state.body?.normal).toEqual({
      assetId: 'tex-heavy-twill',
      scale: 1,
      repeat: { u: 1, v: 1 },
    });

    const invalidScale = executeTextureAction(setRes.state, {
      type: 'set_texture_scale',
      region: 'body',
      textureType: 'normal',
      scale: 0,
    });
    expect(invalidScale.ok).toBe(false);
    if (!invalidScale.ok) expect(invalidScale.code).toBe('VALUE_OUT_OF_RANGE');

    const scaled = executeTextureAction(setRes.state, {
      type: 'set_texture_scale',
      region: 'body',
      textureType: 'normal',
      scale: 2,
    });
    expect(scaled.ok).toBe(true);

    const repeated = executeTextureAction(scaled.state, {
      type: 'set_texture_repeat',
      region: 'body',
      textureType: 'normal',
      repeat: { u: 3, v: 2 },
    });
    expect(repeated.ok).toBe(true);
    expect(repeated.state.body?.normal?.repeat).toEqual({ u: 3, v: 2 });

    // Replacing asset preserves scale & repeat
    const replaced = executeTextureAction(repeated.state, {
      type: 'set_texture',
      region: 'body',
      textureType: 'normal',
      assetId: 'tex-linen-weave',
    });
    expect(replaced.ok).toBe(true);
    expect(replaced.state.body?.normal).toEqual({
      assetId: 'tex-linen-weave',
      scale: 2,
      repeat: { u: 3, v: 2 },
    });

    const intensity = executeTextureAction(replaced.state, {
      type: 'set_normal_scale',
      region: 'body',
      scale: 2.4,
    });
    expect(intensity.ok).toBe(true);
    expect(intensity.state.body?.normalScale).toBe(2.4);

    const removed = executeTextureAction(intensity.state, {
      type: 'remove_texture',
      region: 'body',
      textureType: 'normal',
    });
    expect(removed.ok).toBe(true);
    expect(removed.state.body?.normal).toBeUndefined();
    expect(removed.state.body?.normalScale).toBe(2.4);
  });

  it('applies physical baseColor, normal, and roughness maps in Three.js while preserving region colors', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);

    applyGarmentRegionColors(prepared, { body: '#B96C52', collar: '#153D32' });
    applyGarmentRegionMaterials(prepared, {
      body: 'material-cotton',
      collar: 'material-ribbed-knit',
    });

    const updated = applyGarmentRegionTextures(prepared, {
      body: {
        baseColor: { assetId: 'tex-linen-weave', scale: 1, repeat: { u: 2, v: 2 } },
        normal: { assetId: 'tex-heavy-twill', scale: 0.5, repeat: { u: 1, v: 1 } },
        roughness: { assetId: 'tex-brushed-slub', scale: 1, repeat: { u: 1, v: 1 } },
        normalScale: 2.2,
      },
    });
    expect(updated).toEqual(['body']);

    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;

    expect(bodyMat.color.getHexString()).toBe('b96c52');
    expect(bodyMat.map).toBeInstanceOf(THREE.DataTexture);
    expect(bodyMat.normalMap).toBeInstanceOf(THREE.DataTexture);
    expect(bodyMat.roughnessMap).toBeInstanceOf(THREE.DataTexture);
    expect(bodyMat.normalScale.x).toBeCloseTo(2.2);
    expect(collarMat.color.getHexString()).toBe('153d32');

    prepared.dispose();
  });

  it('connects Textures tab controls in StudioShell with replacement, removal, and Undo', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).not.toHaveAttribute('data-collar-texture');

    await user.click(screen.getByRole('button', { name: 'Materials' }));
    const materialsPanel = screen.getByRole('region', { name: 'Materials' });

    await user.click(within(materialsPanel).getByRole('button', { name: 'Collar' }));
    await user.click(within(materialsPanel).getByRole('tab', { name: 'Textures' }));

    await user.click(within(materialsPanel).getByRole('button', { name: 'Heavy twill' }));
    expect(scene).toHaveAttribute('data-collar-texture', 'tex-heavy-twill');
    expect(scene).not.toHaveAttribute('data-body-texture');

    // Replace with Linen weave
    await user.click(within(materialsPanel).getByRole('button', { name: 'Linen weave' }));
    expect(scene).toHaveAttribute('data-collar-texture', 'tex-linen-weave');

    // Undo restores Heavy twill
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-collar-texture', 'tex-heavy-twill');

    // Remove texture clears slot
    await user.click(within(materialsPanel).getByRole('button', { name: 'Remove texture' }));
    expect(scene).not.toHaveAttribute('data-collar-texture');
  });
});
