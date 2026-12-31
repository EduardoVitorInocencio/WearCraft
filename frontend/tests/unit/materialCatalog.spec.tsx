import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  DEFAULT_FABRIC_MATERIAL_ID,
  executeMaterialAction,
  getAvailableMaterials,
  INITIAL_GARMENT_MATERIAL_STATE,
  resolveEffectiveRegionMaterials,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyGarmentRegionColors,
  applyGarmentRegionMaterials,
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

describe('P07-T003 fabric material catalog and PBR application', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  afterEach(() => {
    disposeProceduralFabricTextures();
  });

  it('exposes the canonical Cotton, Ribbed knit, and Piqué catalog and rejects non-catalog materials', () => {
    const catalog = getAvailableMaterials();
    expect(catalog.map((m) => m.id)).toEqual([
      'material-cotton',
      'material-ribbed-knit',
      'material-pique',
    ]);

    const rejected = executeMaterialAction(INITIAL_GARMENT_MATERIAL_STATE, {
      type: 'set_material',
      region: 'body',
      materialId: 'material-silk-invented',
    });
    expect(rejected.ok).toBe(false);
    expect(rejected.state).toBe(INITIAL_GARMENT_MATERIAL_STATE);
    if (!rejected.ok) {
      expect(rejected.code).toBe('INVALID_MATERIAL_ID');
    }

    const unsupportedRegion = executeMaterialAction(
      INITIAL_GARMENT_MATERIAL_STATE,
      { type: 'set_material', region: 'collar', materialId: 'material-pique' },
      ['body', 'sleeves'],
    );
    expect(unsupportedRegion.ok).toBe(false);
    if (!unsupportedRegion.ok) {
      expect(unsupportedRegion.code).toBe('UNSUPPORTED_REGION');
    }
  });

  it('applies independent fabric PBR and weave textures while preserving region colors and handling missing textures safely', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);

    applyGarmentRegionColors(prepared, {
      body: '#B96C52',
      collar: '#153D32',
      sleeves: '#1C1C19',
    });

    const applied = applyGarmentRegionMaterials(prepared, {
      body: 'material-cotton',
      collar: 'material-ribbed-knit',
      sleeves: 'material-pique',
    });
    expect(applied.ok).toBe(true);
    expect(applied.updatedRegions).toEqual(['body', 'collar', 'sleeves']);

    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;
    const sleevesMat = prepared.regionMaterials.sleeves?.[0] as THREE.MeshStandardMaterial;

    // Independent PBR + weave normal/roughness/albedo/bump maps applied with mm UV normalization
    expect(bodyMat.roughness).toBeCloseTo(0.92);
    expect(collarMat.roughness).toBeCloseTo(0.94);
    expect(sleevesMat.roughness).toBeCloseTo(0.95);
    expect(collarMat.bumpMap).toBeInstanceOf(THREE.DataTexture);
    expect(collarMat.normalMap).toBeInstanceOf(THREE.DataTexture);
    expect(collarMat.roughnessMap).toBeInstanceOf(THREE.DataTexture);
    expect(collarMat.map).toBeInstanceOf(THREE.DataTexture);
    expect(collarMat.normalMap?.repeat.x).toBeLessThan(1);
    expect(collarMat.bumpScale).toBeGreaterThan(bodyMat.bumpScale);

    // Colors preserved independently
    expect(bodyMat.color.getHexString()).toBe('b96c52');
    expect(collarMat.color.getHexString()).toBe('153d32');
    expect(sleevesMat.color.getHexString()).toBe('1c1c19');

    // Missing texture reports failure and preserves committed roughness/bumpMap
    const missingTextureResult = applyGarmentRegionMaterials(
      prepared,
      { collar: 'material-pique' },
      () => null,
    );
    expect(missingTextureResult.ok).toBe(false);
    expect(missingTextureResult.failures[0]?.code).toBe('TEXTURE_UNAVAILABLE');
    expect(collarMat.roughness).toBeCloseTo(0.94);

    prepared.dispose();
  });

  it('supports store set_material, reset_material, undo/redo, and color layer preservation', () => {
    const store = useStudioSessionStore.getState();

    expect(
      store.applyColorAction({ type: 'set_color', region: 'collar', color: '#153D32' }).ok,
    ).toBe(true);
    expect(
      store.applyMaterialAction({
        type: 'set_material',
        region: 'collar',
        materialId: 'material-ribbed-knit',
      }).ok,
    ).toBe(true);

    expect(resolveEffectiveRegionMaterials(useStudioSessionStore.getState().materials)).toEqual({
      body: DEFAULT_FABRIC_MATERIAL_ID,
      collar: 'material-ribbed-knit',
      sleeves: DEFAULT_FABRIC_MATERIAL_ID,
    });
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBe('#153D32');

    useStudioSessionStore.getState().undo();
    expect(resolveEffectiveRegionMaterials(useStudioSessionStore.getState().materials).collar).toBe(
      DEFAULT_FABRIC_MATERIAL_ID,
    );
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBe('#153D32');

    useStudioSessionStore.getState().redo();
    expect(resolveEffectiveRegionMaterials(useStudioSessionStore.getState().materials).collar).toBe(
      'material-ribbed-knit',
    );

    expect(store.applyMaterialAction({ type: 'reset_material', region: 'all' }).ok).toBe(true);
    expect(resolveEffectiveRegionMaterials(useStudioSessionStore.getState().materials)).toEqual({
      body: DEFAULT_FABRIC_MATERIAL_ID,
      collar: DEFAULT_FABRIC_MATERIAL_ID,
      sleeves: DEFAULT_FABRIC_MATERIAL_ID,
    });
  });

  it('connects Materials catalog panel to StudioShell with per-region selection, Undo, and Reset', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-body-material', 'material-cotton');
    expect(scene).toHaveAttribute('data-collar-material', 'material-cotton');

    await user.click(screen.getByRole('button', { name: 'Materials' }));
    const materialsPanel = screen.getByRole('region', { name: 'Materials' });

    await user.click(within(materialsPanel).getByRole('button', { name: 'Collar' }));
    await user.click(within(materialsPanel).getByRole('button', { name: /Ribbed knit/i }));

    expect(scene).toHaveAttribute('data-collar-material', 'material-ribbed-knit');
    expect(scene).toHaveAttribute('data-body-material', 'material-cotton');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-collar-material', 'material-cotton');

    await user.click(within(materialsPanel).getByRole('button', { name: /Piqué/i }));
    expect(scene).toHaveAttribute('data-collar-material', 'material-pique');

    await user.click(within(materialsPanel).getByRole('button', { name: 'Reset all materials' }));
    expect(scene).toHaveAttribute('data-collar-material', 'material-cotton');
  });
});
