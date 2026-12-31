import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import { RegionSelectorPanel } from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  applyRegionSelectionHighlight,
  buildGarmentRegionCatalog,
  prepareGarmentScene,
  resolveRegionForMeshName,
  selectGarmentRegion,
  TSHIRT_REGISTRY_RECORD,
  type GarmentRegionDescriptor,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function buildSyntheticTshirtScene(meshNames: readonly string[]): THREE.Group {
  const group = new THREE.Group();
  const sharedSlot0 = new THREE.MeshStandardMaterial({
    name: 'Body_FRONT_2664',
    color: new THREE.Color('#ffffff'),
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    name: 'Sleeves_FRONT_2664',
    color: new THREE.Color('#ffffff'),
  });

  for (const name of meshNames) {
    const geom = new THREE.BoxGeometry(0.4, 0.4, 0.1);
    const isSleeve = name === 'Object_18' || name === 'Object_20';
    const mesh = new THREE.Mesh(geom, isSleeve ? sleeveMat : sharedSlot0);
    mesh.name = name;
    group.add(mesh);
  }
  return group;
}

describe('P07-T001 garment region system and stable region identifiers', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('builds a deterministic region catalog and maps model-specific meshes back to business IDs', () => {
    const catalog = buildGarmentRegionCatalog(TSHIRT_REGISTRY_RECORD);
    expect(catalog.map((r) => r.id)).toEqual(['body', 'collar', 'sleeves']);
    expect(catalog.every((r) => r.supported)).toBe(true);
    expect(catalog.every((r) => r.visibleOnViews.includes('front'))).toBe(true);
    expect(catalog.every((r) => r.visibleOnViews.includes('back'))).toBe(true);

    expect(resolveRegionForMeshName(TSHIRT_REGISTRY_RECORD, 'Object_10')).toBe('body');
    expect(resolveRegionForMeshName(TSHIRT_REGISTRY_RECORD, 'Object_6')).toBe('collar');
    expect(resolveRegionForMeshName(TSHIRT_REGISTRY_RECORD, 'Object_18')).toBe('sleeves');
    expect(resolveRegionForMeshName(TSHIRT_REGISTRY_RECORD, 'Unknown_Mesh')).toBeNull();
  });

  it('flags absent regions as unsupported and refuses to silently target another region', () => {
    const meshesWithoutCollar = new Set([
      'Object_10',
      'Object_11',
      'Object_12',
      'Object_14',
      'Object_15',
      'Object_16',
      'Object_18',
      'Object_20',
    ]);
    const catalog = buildGarmentRegionCatalog(TSHIRT_REGISTRY_RECORD, meshesWithoutCollar);
    const collar = catalog.find((r) => r.id === 'collar');
    expect(collar?.supported).toBe(false);
    expect(collar?.unavailableReason).toBeTruthy();

    const rejected = selectGarmentRegion(catalog, 'collar', 'body');
    expect(rejected.ok).toBe(false);
    expect(rejected.selectedRegion).toBe('body');
    if (!rejected.ok) {
      expect(rejected.code).toBe('REGION_UNAVAILABLE');
    }

    const accepted = selectGarmentRegion(catalog, 'sleeves', 'body');
    expect(accepted).toEqual({ ok: true, selectedRegion: 'sleeves' });
  });

  it('applies non-destructive selection highlight only to the selected region without altering base color or sibling regions', () => {
    const synthetic = buildSyntheticTshirtScene([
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
    ]);
    const prepared = prepareGarmentScene(synthetic, TSHIRT_REGISTRY_RECORD);

    const collarHighlight = applyRegionSelectionHighlight(prepared, 'collar');
    expect(collarHighlight).toEqual({ highlightedRegion: 'collar', highlightedMeshCount: 2 });

    const collarMat = prepared.regionMaterials.collar?.[0] as THREE.MeshStandardMaterial;
    const bodyMat = prepared.regionMaterials.body?.[0] as THREE.MeshStandardMaterial;
    expect(collarMat.emissiveIntensity).toBeGreaterThan(0);
    expect(bodyMat.emissiveIntensity).toBe(0);
    expect(collarMat.color.getHexString()).toBe('ffffff');

    const cleared = applyRegionSelectionHighlight(prepared, null);
    expect(cleared).toEqual({ highlightedRegion: null, highlightedMeshCount: 0 });
    expect(collarMat.emissiveIntensity).toBe(0);

    prepared.dispose();
  });

  it('disables absent regions with an explicit explanation in RegionSelectorPanel', async () => {
    const user = userEvent.setup();
    const onSelectRegion = vi.fn();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });
    const partialRegions: readonly GarmentRegionDescriptor[] = [
      { id: 'body', supported: true, meshNames: ['Object_10'], visibleOnViews: ['front', 'back'] },
      {
        id: 'collar',
        supported: false,
        meshNames: [],
        visibleOnViews: [],
        unavailableReason: 'Collar mesh is absent in this garment asset.',
      },
      {
        id: 'sleeves',
        supported: true,
        meshNames: ['Object_18'],
        visibleOnViews: ['front', 'back'],
      },
    ];

    render(
      <I18nextProvider i18n={i18n}>
        <RegionSelectorPanel
          regions={partialRegions}
          selectedRegion="body"
          onSelectRegion={onSelectRegion}
        />
      </I18nextProvider>,
    );

    const collarButton = screen.getByRole('button', { name: 'Collar' });
    expect(collarButton).toBeDisabled();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Collar mesh is absent in this garment asset.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sleeves' }));
    expect(onSelectRegion).toHaveBeenCalledWith('sleeves');
  });

  it('connects the Select inspector panel to GarmentSceneFacade in StudioShell without mutating design state', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'pt-BR' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-selected-region', 'none');

    await user.click(screen.getByRole('button', { name: 'Selecionar' }));
    const selectPanel = screen.getByRole('region', { name: 'Selecionar' });

    await user.click(within(selectPanel).getByRole('button', { name: 'Gola' }));
    expect(scene).toHaveAttribute('data-selected-region', 'collar');
    expect(within(selectPanel).getByText('Selecionada')).toBeInTheDocument();

    await user.click(within(selectPanel).getByRole('button', { name: 'Limpar seleção de região' }));
    expect(scene).toHaveAttribute('data-selected-region', 'none');

    expect(useStudioSessionStore.getState().isDirty).toBe(false);
    expect(useStudioSessionStore.getState().revision).toBe(0);
  });
});
