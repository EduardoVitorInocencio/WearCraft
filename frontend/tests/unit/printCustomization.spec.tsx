import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import * as THREE from 'three';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import {
  executePrintAction,
  findOrphanUploadedPrintAssets,
  INITIAL_GARMENT_PRINTS,
  MAX_PRINT_FILE_BYTES,
  STARTER_PRINT_ASSETS,
  validatePrintImageFile,
  type PrintAssetRecord,
} from '../../src/features/customization/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  buildLocalizedDecalGroup,
  prepareGarmentScene,
  resolveDecalPlacement,
  resolvePrintOffsetFromWorldPoint,
  TSHIRT_REGISTRY_RECORD,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function buildSyntheticTshirtScene(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffffff') });
  const specs: Array<[string, number]> = [
    ['Object_6', 0],
    ['Object_8', 0],
    ['Object_10', 0.14],
    ['Object_11', 0.14],
    ['Object_12', 0.14],
    ['Object_14', -0.14],
    ['Object_15', -0.14],
    ['Object_16', -0.14],
    ['Object_18', 0],
    ['Object_20', 0],
  ];

  for (const [name, z] of specs) {
    const geom = new THREE.BoxGeometry(0.6, 0.8, 0.08);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    mesh.position.set(0, 0, z);
    group.add(mesh);
  }
  return group;
}

describe('P07-T006 image upload and localized decal rendering', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('provides starter emblems and validates uploaded image MIME and size limits', () => {
    expect(STARTER_PRINT_ASSETS.map((a) => a.name)).toEqual([
      'Antigravity',
      'Codex',
      'Python',
      'React',
      'WearCraft',
    ]);

    expect(validatePrintImageFile({ type: 'image/png', size: 1024 }).ok).toBe(true);
    expect(validatePrintImageFile({ type: 'image/jpeg', size: 2048 }).ok).toBe(true);
    expect(validatePrintImageFile({ type: 'image/webp', size: 4096 }).ok).toBe(true);

    const badMime = validatePrintImageFile({ type: 'application/pdf', size: 1024 });
    expect(badMime.ok).toBe(false);
    if (!badMime.ok) expect(badMime.code).toBe('INVALID_MIME_TYPE');

    const empty = validatePrintImageFile({ type: 'image/png', size: 0 });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.code).toBe('EMPTY_FILE');

    const oversize = validatePrintImageFile({
      type: 'image/png',
      size: MAX_PRINT_FILE_BYTES + 1,
    });
    expect(oversize.ok).toBe(false);
    if (!oversize.ok) expect(oversize.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('executes all 7 print actions, rejects invalid inputs, and detects orphan uploaded assets', () => {
    const assetIds = [...STARTER_PRINT_ASSETS.map((a) => a.id), 'upload-1'];

    const badAsset = executePrintAction(
      INITIAL_GARMENT_PRINTS,
      { type: 'add_print', assetId: 'missing', position: 'front_center' },
      assetIds,
    );
    expect(badAsset.ok).toBe(false);
    if (!badAsset.ok) expect(badAsset.code).toBe('INVALID_ASSET_ID');

    const added = executePrintAction(
      INITIAL_GARMENT_PRINTS,
      { type: 'add_print', assetId: 'upload-1', position: 'front_center' },
      assetIds,
    );
    expect(added.ok).toBe(true);
    const printId = added.ok ? added.printId! : '';

    const scaled = executePrintAction(
      added.prints,
      { type: 'set_print_scale', printId, scale: 1.4 },
      assetIds,
    );
    expect(scaled.ok).toBe(true);
    expect(scaled.prints[0]?.scale).toBe(1.4);

    const badScale = executePrintAction(
      scaled.prints,
      { type: 'set_print_scale', printId, scale: 9 },
      assetIds,
    );
    expect(badScale.ok).toBe(false);
    if (!badScale.ok) expect(badScale.code).toBe('VALUE_OUT_OF_RANGE');

    const rotated = executePrintAction(
      scaled.prints,
      { type: 'set_print_rotation', printId, rotation: 45 },
      assetIds,
    );
    expect(rotated.prints[0]?.rotation).toBe(45);

    const moved = executePrintAction(
      rotated.prints,
      {
        type: 'set_print_position',
        printId,
        position: 'back_center',
        offsetX: 0.25,
        offsetY: -0.2,
      },
      assetIds,
    );
    expect(moved.prints[0]?.position).toBe('back_center');
    expect(moved.prints[0]?.offsetX).toBe(0.25);
    expect(moved.prints[0]?.offsetY).toBe(-0.2);

    const badOffset = executePrintAction(
      moved.prints,
      { type: 'set_print_position', printId, position: 'front_center', offsetX: 3.5 },
      assetIds,
    );
    expect(badOffset.ok).toBe(false);
    if (!badOffset.ok) expect(badOffset.code).toBe('VALUE_OUT_OF_RANGE');

    const hidden = executePrintAction(
      moved.prints,
      { type: 'set_print_visibility', printId, visible: false },
      assetIds,
    );
    expect(hidden.prints[0]?.visible).toBe(false);

    const replaced = executePrintAction(
      hidden.prints,
      { type: 'replace_print', printId, assetId: 'print-starter-python' },
      assetIds,
    );
    expect(replaced.prints[0]?.assetId).toBe('print-starter-python');

    const uploadedRecords: PrintAssetRecord[] = [
      {
        id: 'upload-1',
        name: 'logo.png',
        dataUrl: 'data:image/png;base64,AA==',
        mimeType: 'image/png',
        source: 'upload',
      },
    ];
    expect(findOrphanUploadedPrintAssets(uploadedRecords, replaced.prints)).toEqual(['upload-1']);

    const removed = executePrintAction(
      replaced.prints,
      { type: 'remove_print', printId },
      assetIds,
    );
    expect(removed.prints).toHaveLength(0);
  });

  it('projects localized DecalGeometry onto front and back torso meshes and disposes cleanly', () => {
    const prepared = prepareGarmentScene(buildSyntheticTshirtScene(), TSHIRT_REGISTRY_RECORD);
    const texture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

    const frontPlacement = resolveDecalPlacement(prepared, {
      id: 'print-1',
      assetId: 'print-starter-antigravity',
      position: 'front_center',
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      rotation: 0,
      visible: true,
    });
    expect(
      frontPlacement?.targetMeshes.every((m) =>
        ['Object_10', 'Object_11', 'Object_12'].includes(m.name),
      ),
    ).toBe(true);

    // Click-to-place surface hit maps world coordinates onto front/back offsets
    const frontHit = resolvePrintOffsetFromWorldPoint(
      prepared,
      new THREE.Vector3(0.18, 0.24, 0.28),
      'Object_10',
    );
    expect(frontHit.position).toBe('front_center');
    expect(frontHit.offsetX).toBeGreaterThan(0);
    expect(frontHit.offsetY).toBeGreaterThan(0);

    const backHit = resolvePrintOffsetFromWorldPoint(
      prepared,
      new THREE.Vector3(-0.1, -0.1, -0.28),
      'Object_14',
    );
    expect(backHit.position).toBe('back_center');

    const built = buildLocalizedDecalGroup(
      prepared,
      {
        id: 'print-1',
        assetId: 'print-starter-antigravity',
        position: 'front_center',
        offsetX: frontHit.offsetX,
        offsetY: frontHit.offsetY,
        scale: 1,
        rotation: 15,
        visible: true,
      },
      texture,
    );
    expect(built).not.toBeNull();
    expect(built?.group.children.length).toBeGreaterThan(0);
    built?.dispose();

    const hiddenBuild = buildLocalizedDecalGroup(
      prepared,
      {
        id: 'print-1',
        assetId: 'print-starter-antigravity',
        position: 'back_center',
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        rotation: 0,
        visible: false,
      },
      texture,
    );
    expect(hiddenBuild).toBeNull();

    texture.dispose();
    prepared.dispose();
  });

  it('connects starter prints, visibility, Undo, removal, and Create with AI CTA in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-prints-count', '0');

    await user.click(screen.getByRole('button', { name: 'Prints' }));
    const printsPanel = screen.getByRole('region', { name: 'Prints' });

    await user.click(within(printsPanel).getByRole('button', { name: 'Antigravity' }));
    expect(scene).toHaveAttribute('data-prints-count', '1');
    expect(scene).toHaveAttribute('data-visible-prints-count', '1');
    expect(scene).toHaveAttribute('data-print-placement-mode', 'active');

    const visibleToggle = within(printsPanel).getByRole('switch', { name: 'Visible' });
    await user.click(visibleToggle);
    expect(scene).toHaveAttribute('data-visible-prints-count', '0');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(scene).toHaveAttribute('data-visible-prints-count', '1');

    await user.click(within(printsPanel).getByRole('button', { name: 'Remove' }));
    expect(scene).toHaveAttribute('data-prints-count', '0');

    await user.click(
      within(printsPanel).getByRole('button', { name: 'Create custom print with AI' }),
    );
    expect(screen.getByRole('region', { name: 'AI assistant' })).toBeInTheDocument();
  });
});
