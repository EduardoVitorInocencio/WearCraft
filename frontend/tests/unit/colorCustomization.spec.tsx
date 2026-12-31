import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  applyBaseGarmentColor,
  DEFAULT_GARMENT_BASE_COLOR,
  executeColorAction,
  INITIAL_GARMENT_COLOR_STATE,
  PREDEFINED_GARMENT_COLOR_PALETTE,
  resolveEffectiveRegionColors,
  validateStrictHexColor,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyGarmentRegionColors,
  prepareGarmentScene,
  TSHIRT_REGISTRY_RECORD,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function buildSyntheticTshirtScene(): THREE.Group {
  const group = new THREE.Group();
  const sharedSlot0 = new THREE.MeshStandardMaterial({
    name: 'Body_FRONT_2664',
    color: new THREE.Color('#ffffff'),
    roughness: 0.72,
    metalness: 0.05,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    name: 'Sleeves_FRONT_2664',
    color: new THREE.Color('#ffffff'),
    roughness: 0.72,
    metalness: 0.05,
  });

  const names = [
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
  for (const name of names) {
    const geom = new THREE.BoxGeometry(0.4, 0.4, 0.1);
    const isSleeve = name === 'Object_18' || name === 'Object_20';
    const mesh = new THREE.Mesh(geom, isSleeve ? sleeveMat : sharedSlot0);
    mesh.name = name;
    group.add(mesh);
  }
  return group;
}

describe('P07-T002 base and region color customization (set_color, reset_color)', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('validates strict #RRGGBB HEX colors and rejects invalid formats or unsupported regions without mutating state', () => {
    expect(validateStrictHexColor('#b96c52')).toBe('#B96C52');
    expect(validateStrictHexColor('#FFF')).toBeNull();
    expect(validateStrictHexColor('red')).toBeNull();
    expect(PREDEFINED_GARMENT_COLOR_PALETTE.map((s) => s.hex)).toEqual([
      '#B96C52',
      '#153D32',
      '#F7F3EF',
      '#E5DED5',
      '#1C1C19',
    ]);

    const invalidColor = executeColorAction(INITIAL_GARMENT_COLOR_STATE, {
      type: 'set_color',
      region: 'body',
      color: '#XYZ123',
    });
    expect(invalidColor.ok).toBe(false);
    expect(invalidColor.state).toBe(INITIAL_GARMENT_COLOR_STATE);
    if (!invalidColor.ok) {
      expect(invalidColor.code).toBe('VALIDATION_ERROR');
    }

    const unsupportedRegion = executeColorAction(
      INITIAL_GARMENT_COLOR_STATE,
      { type: 'set_color', region: 'collar', color: '#153D32' },
      ['body', 'sleeves'],
    );
    expect(unsupportedRegion.ok).toBe(false);
    expect(unsupportedRegion.state).toBe(INITIAL_GARMENT_COLOR_STATE);
    if (!unsupportedRegion.ok) {
      expect(unsupportedRegion.code).toBe('UNSUPPORTED_REGION');
    }

    const baseApplied = applyBaseGarmentColor(INITIAL_GARMENT_COLOR_STATE, '#1c1c19');
    expect(baseApplied.ok).toBe(true);
    expect(resolveEffectiveRegionColors(baseApplied.state)).toEqual({
      body: '#1C1C19',
      collar: '#1C1C19',
      sleeves: '#1C1C19',
    });
  });

  it('applies independent region colors in Three.js while preserving unrelated PBR properties', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);

    const updated = applyGarmentRegionColors(prepared, {
      body: '#B96C52',
      collar: '#1C1C19',
      sleeves: '#153D32',
    });
    expect(updated).toEqual(['body', 'collar', 'sleeves']);

    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;
    const sleevesMat = prepared.regionMaterials.sleeves?.[0] as THREE.MeshStandardMaterial;

    expect(bodyMat.color.getHexString()).toBe('b96c52');
    expect(collarMat.color.getHexString()).toBe('1c1c19');
    expect(sleevesMat.color.getHexString()).toBe('153d32');
    expect(bodyMat.roughness).toBeCloseTo(0.72);
    expect(collarMat.metalness).toBeCloseTo(0.05);

    prepared.dispose();
  });

  it('supports store set_color, reset_color, invalid rejection, and undo/redo restoration', () => {
    const store = useStudioSessionStore.getState();

    expect(store.applyBaseColor('#E5DED5').ok).toBe(true);
    expect(
      store.applyColorAction({ type: 'set_color', region: 'collar', color: '#153D32' }).ok,
    ).toBe(true);

    const revBeforeInvalid = useStudioSessionStore.getState().revision;
    const rejected = store.applyColorAction({
      type: 'set_color',
      region: 'sleeves',
      color: 'invalid',
    });
    expect(rejected.ok).toBe(false);
    expect(useStudioSessionStore.getState().revision).toBe(revBeforeInvalid);

    expect(resolveEffectiveRegionColors(useStudioSessionStore.getState().colors)).toEqual({
      body: '#E5DED5',
      collar: '#153D32',
      sleeves: '#E5DED5',
    });

    useStudioSessionStore.getState().undo();
    expect(resolveEffectiveRegionColors(useStudioSessionStore.getState().colors)).toEqual({
      body: '#E5DED5',
      collar: '#E5DED5',
      sleeves: '#E5DED5',
    });

    useStudioSessionStore.getState().redo();
    expect(resolveEffectiveRegionColors(useStudioSessionStore.getState().colors)).toEqual({
      body: '#E5DED5',
      collar: '#153D32',
      sleeves: '#E5DED5',
    });

    expect(store.applyColorAction({ type: 'reset_color', region: 'all' }).ok).toBe(true);
    expect(resolveEffectiveRegionColors(useStudioSessionStore.getState().colors)).toEqual({
      body: DEFAULT_GARMENT_BASE_COLOR,
      collar: DEFAULT_GARMENT_BASE_COLOR,
      sleeves: DEFAULT_GARMENT_BASE_COLOR,
    });
  });

  it('connects Colors panel swatches, RGB input validation, reset, and Undo in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-body-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-collar-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-sleeves-color', '#F7F3EF');

    await user.click(screen.getByRole('button', { name: 'Colors' }));
    const colorsPanel = screen.getByRole('region', { name: 'Colors' });

    // Edit collar independently with preset swatch Forest (#153D32)
    await user.click(within(colorsPanel).getByRole('button', { name: 'Collar' }));
    await user.click(within(colorsPanel).getByRole('button', { name: /Forest/i }));
    expect(scene).toHaveAttribute('data-collar-color', '#153D32');
    expect(scene).toHaveAttribute('data-body-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-sleeves-color', '#F7F3EF');

    // Edit body via RGB text input
    await user.click(within(colorsPanel).getByRole('button', { name: 'Body' }));
    const colorInput = within(colorsPanel).getByLabelText('HEX or RGB color');
    await user.clear(colorInput);
    await user.type(colorInput, 'rgb(185, 108, 82)');
    await user.click(within(colorsPanel).getByRole('button', { name: 'Apply' }));
    expect(scene).toHaveAttribute('data-body-color', '#B96C52');

    // Reject invalid format without mutating design
    const revBefore = useStudioSessionStore.getState().revision;
    await user.clear(colorInput);
    await user.type(colorInput, 'not-a-color');
    await user.click(within(colorsPanel).getByRole('button', { name: 'Apply' }));
    expect(scene).toHaveAttribute('data-body-color', '#B96C52');
    expect(useStudioSessionStore.getState().revision).toBe(revBefore);

    // Undo restores previous body color (#F7F3EF) while preserving collar (#153D32)
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-body-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-collar-color', '#153D32');

    // Reset all restores every region to default Ivory
    await user.click(within(colorsPanel).getByRole('button', { name: 'Reset all colors' }));
    expect(scene).toHaveAttribute('data-body-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-collar-color', '#F7F3EF');
    expect(scene).toHaveAttribute('data-sleeves-color', '#F7F3EF');
  });
});
