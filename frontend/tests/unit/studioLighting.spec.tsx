import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

import {
  cycleLightingPreset,
  DEFAULT_LIGHTING_PRESET_ID,
  GarmentSceneFacade,
  getLightingPreset,
  isLightingPresetId,
  LIGHTING_PRESET_IDS,
  listLightingPresets,
  mapLightingKeyToPreset,
  prepareGarmentScene,
  TSHIRT_REGISTRY_RECORD,
  type LightingPresetId,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

describe('P06-T005 studio lighting presets and shadows', () => {
  it('exposes studio lighting presets with shadow configs and cycles cleanly without mutating design state', () => {
    const presets = listLightingPresets();
    expect(presets.map((p) => p.id)).toEqual([...LIGHTING_PRESET_IDS]);
    expect(isLightingPresetId('studio-neutral')).toBe(true);
    expect(isLightingPresetId('unknown-preset')).toBe(false);

    for (const preset of presets) {
      expect(preset.keyLight.castShadow).toBe(true);
      expect(preset.shadow.enabled).toBe(true);
      expect(preset.shadow.mapSize).toBeGreaterThanOrEqual(512);
    }

    const next = cycleLightingPreset(DEFAULT_LIGHTING_PRESET_ID, 1);
    expect(next).toBe('warm-daylight');
    expect(getLightingPreset(next).id).toBe('warm-daylight');
    expect(cycleLightingPreset(next, -1)).toBe('studio-neutral');

    // Saved design state must remain untouched
    const storeState = useStudioSessionStore.getState();
    expect(storeState.revision).toBe(0);
    expect(storeState.isDirty).toBe(false);
  });

  it('enables castShadow and receiveShadow on all prepared garment meshes', () => {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial();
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
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.2), mat);
      mesh.name = name;
      group.add(mesh);
    }

    const prepared = prepareGarmentScene(group, TSHIRT_REGISTRY_RECORD);
    for (const mesh of [
      ...(prepared.regionMeshes.body ?? []),
      ...(prepared.regionMeshes.collar ?? []),
      ...(prepared.regionMeshes.sleeves ?? []),
    ]) {
      expect(mesh.castShadow).toBe(true);
      expect(mesh.receiveShadow).toBe(true);
    }
    prepared.dispose();
  });

  it('supports keyboard cycling of lighting presets on GarmentSceneFacade', async () => {
    expect(mapLightingKeyToPreset('l', 'studio-neutral')).toBe('warm-daylight');
    expect(mapLightingKeyToPreset('[', 'studio-neutral')).toBe('high-contrast');
    expect(mapLightingKeyToPreset('z', 'studio-neutral')).toBeNull();

    const user = userEvent.setup();
    const selected: LightingPresetId[] = [];
    const onLightingPresetChange = vi.fn((preset: LightingPresetId) => selected.push(preset));

    const { container } = render(
      <GarmentSceneFacade
        lightingPreset="studio-neutral"
        onLightingPresetChange={onLightingPresetChange}
        checkWebGL={() => ({ supported: false, version: null, reason: 'No WebGL in jsdom' })}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-lighting-preset', 'studio-neutral');
    root.focus();
    await user.keyboard('l[[');

    expect(selected).toEqual(['warm-daylight', 'high-contrast']);
  });
});
