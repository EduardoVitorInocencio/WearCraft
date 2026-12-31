import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  executeSetMaterialPropertiesAction,
  INITIAL_GARMENT_MATERIAL_STATE,
  INITIAL_GARMENT_PBR_OVERRIDES,
  PBR_PROPERTY_SPECS,
  resolveEffectiveRegionPbr,
  SUPPORTED_PBR_PROPERTY_KEYS,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyGarmentRegionColors,
  applyGarmentRegionMaterials,
  applyGarmentRegionPbr,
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

describe('P07-T004 PBR property customization (set_material_properties)', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  afterEach(() => {
    disposeProceduralFabricTextures();
  });

  it('enforces valid numeric ranges, realistic defaults, and rejects out-of-range or unsupported transmission values', () => {
    expect(SUPPORTED_PBR_PROPERTY_KEYS).toEqual([
      'roughness',
      'metalness',
      'normalScale',
      'opacity',
    ]);
    expect(PBR_PROPERTY_SPECS.transmission.supported).toBe(false);
    expect(PBR_PROPERTY_SPECS.transmission.aiEligible).toBe(false);

    const defaults = resolveEffectiveRegionPbr(
      INITIAL_GARMENT_MATERIAL_STATE,
      INITIAL_GARMENT_PBR_OVERRIDES,
    );
    expect(defaults.body).toEqual({
      roughness: 0.92,
      metalness: 0.0,
      normalScale: 1.15,
      opacity: 1,
    });

    const outOfRange = executeSetMaterialPropertiesAction(INITIAL_GARMENT_PBR_OVERRIDES, {
      type: 'set_material_properties',
      region: 'body',
      properties: { roughness: 1.5 },
    });
    expect(outOfRange.ok).toBe(false);
    expect(outOfRange.state).toBe(INITIAL_GARMENT_PBR_OVERRIDES);
    if (!outOfRange.ok) {
      expect(outOfRange.code).toBe('VALUE_OUT_OF_RANGE');
      expect(outOfRange.field).toBe('roughness');
    }

    const unsupportedTransmission = executeSetMaterialPropertiesAction(
      INITIAL_GARMENT_PBR_OVERRIDES,
      {
        type: 'set_material_properties',
        region: 'body',
        properties: { transmission: 0.5 },
      },
    );
    expect(unsupportedTransmission.ok).toBe(false);
    if (!unsupportedTransmission.ok) {
      expect(unsupportedTransmission.code).toBe('UNSUPPORTED_OPERATION');
    }

    const emptyPayload = executeSetMaterialPropertiesAction(INITIAL_GARMENT_PBR_OVERRIDES, {
      type: 'set_material_properties',
      region: 'body',
      properties: {},
    });
    expect(emptyPayload.ok).toBe(false);
    if (!emptyPayload.ok) {
      expect(emptyPayload.code).toBe('VALIDATION_ERROR');
    }
  });

  it('applies PBR overrides to Three.js region materials while preserving independent color and weave bumpMap', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);

    applyGarmentRegionColors(prepared, { body: '#B96C52', collar: '#153D32' });
    applyGarmentRegionMaterials(prepared, {
      body: 'material-cotton',
      collar: 'material-ribbed-knit',
    });

    const updated = applyGarmentRegionPbr(prepared, {
      collar: { roughness: 0.45, metalness: 0.15, normalScale: 1.2, opacity: 0.9 },
    });
    expect(updated).toEqual(['collar']);

    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;
    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;

    expect(collarMat.roughness).toBeCloseTo(0.45);
    expect(collarMat.metalness).toBeCloseTo(0.15);
    expect(collarMat.opacity).toBeCloseTo(0.9);
    expect(collarMat.transparent).toBe(true);
    expect(collarMat.color.getHexString()).toBe('153d32');
    expect(collarMat.bumpMap).toBeInstanceOf(THREE.DataTexture);

    // Body remains untouched
    expect(bodyMat.roughness).toBeCloseTo(0.92);
    expect(bodyMat.transparent).toBe(false);

    prepared.dispose();
  });

  it('supports store set_material_properties, undo/redo, and reset_material clearing PBR overrides', () => {
    const store = useStudioSessionStore.getState();

    expect(
      store.applyMaterialPropertiesAction({
        type: 'set_material_properties',
        region: 'collar',
        properties: { roughness: 0.5, metalness: 0.1 },
      }).ok,
    ).toBe(true);

    expect(
      resolveEffectiveRegionPbr(
        useStudioSessionStore.getState().materials,
        useStudioSessionStore.getState().pbrOverrides,
      ).collar.roughness,
    ).toBeCloseTo(0.5);

    useStudioSessionStore.getState().undo();
    expect(
      resolveEffectiveRegionPbr(
        useStudioSessionStore.getState().materials,
        useStudioSessionStore.getState().pbrOverrides,
      ).collar.roughness,
    ).toBeCloseTo(0.92);

    useStudioSessionStore.getState().redo();
    expect(
      resolveEffectiveRegionPbr(
        useStudioSessionStore.getState().materials,
        useStudioSessionStore.getState().pbrOverrides,
      ).collar.roughness,
    ).toBeCloseTo(0.5);

    expect(store.applyMaterialAction({ type: 'reset_material', region: 'collar' }).ok).toBe(true);
    expect(
      resolveEffectiveRegionPbr(
        useStudioSessionStore.getState().materials,
        useStudioSessionStore.getState().pbrOverrides,
      ).collar.roughness,
    ).toBeCloseTo(0.92);
  });

  it('exposes Basic/Advanced tabs, PBR sliders, and disabled transmission notice in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-collar-roughness', '0.92');

    await user.click(screen.getByRole('button', { name: 'Materials' }));
    const materialsPanel = screen.getByRole('region', { name: 'Materials' });

    await user.click(within(materialsPanel).getByRole('button', { name: 'Collar' }));
    await user.click(within(materialsPanel).getByRole('tab', { name: 'Advanced' }));

    expect(
      within(materialsPanel).getByText(
        'Transmission is disabled on opaque T-shirt fabric materials.',
      ),
    ).toBeInTheDocument();

    const roughnessSlider = within(materialsPanel).getByRole('slider', { name: 'Roughness' });
    roughnessSlider.focus();
    await user.keyboard('{ArrowLeft}');

    expect(scene).toHaveAttribute('data-collar-roughness', '0.90');
    expect(scene).toHaveAttribute('data-body-roughness', '0.92');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-collar-roughness', '0.92');
  });
});
