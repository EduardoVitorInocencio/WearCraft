import { beforeEach, describe, expect, it } from 'vitest';

import {
  executeDesignAction,
  executeDesignActionBatch,
  INITIAL_DESIGN_STATE_SNAPSHOT,
  useStudioSessionStore,
  type ExecutableDesignAction,
} from '../../src/store/index.ts';

describe('P07-T008 centralized design action executor', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('executes typed actions across all customization layers while preserving unrelated properties', () => {
    let state = INITIAL_DESIGN_STATE_SNAPSHOT;

    // 1. Color
    const c1 = executeDesignAction(state, {
      type: 'set_color',
      region: 'body',
      color: '#B96C52',
    });
    expect(c1.ok).toBe(true);
    state = c1.state;

    // 2. Material
    const m1 = executeDesignAction(state, {
      type: 'set_material',
      region: 'collar',
      materialId: 'material-ribbed-knit',
    });
    expect(m1.ok).toBe(true);
    state = m1.state;

    // 3. PBR properties
    const pbr1 = executeDesignAction(state, {
      type: 'set_material_properties',
      region: 'body',
      properties: { roughness: 0.72, normalScale: 1.4 },
    });
    expect(pbr1.ok).toBe(true);
    state = pbr1.state;

    // 4. Physical texture
    const tex1 = executeDesignAction(state, {
      type: 'set_texture',
      region: 'sleeves',
      textureType: 'normal',
      assetId: 'tex-linen-weave',
    });
    expect(tex1.ok).toBe(true);
    state = tex1.state;

    // 5. Localized print
    const pr1 = executeDesignAction(state, {
      type: 'add_print',
      assetId: 'print-starter-antigravity',
      position: 'front_center',
    });
    expect(pr1.ok).toBe(true);
    state = pr1.state;

    // 6. Surface pattern
    const pat1 = executeDesignAction(state, {
      type: 'set_pattern',
      assetId: 'pattern-stripes',
      repeat: { u: 3, v: 3 },
      scale: 1.2,
      rotation: 15,
    });
    expect(pat1.ok).toBe(true);
    state = pat1.state;

    // All unrelated layers remain intact simultaneously
    expect(state.colors.regionColors.body).toBe('#B96C52');
    expect(state.materials.regionMaterials.collar).toBe('material-ribbed-knit');
    expect(state.pbrOverrides.body?.roughness).toBe(0.72);
    expect(state.textures.sleeves?.normal?.assetId).toBe('tex-linen-weave');
    expect(state.prints).toHaveLength(1);
    expect(state.pattern?.assetId).toBe('pattern-stripes');

    // 7. reset_property only resets the requested property
    const resetPbr = executeDesignAction(state, {
      type: 'reset_property',
      region: 'body',
      property: 'pbr',
    });
    expect(resetPbr.ok).toBe(true);
    expect(resetPbr.state.pbrOverrides.body).toBeUndefined();
    expect(resetPbr.state.colors.regionColors.body).toBe('#B96C52');

    // 8. reset_region only resets the target region
    const resetCollar = executeDesignAction(resetPbr.state, {
      type: 'reset_region',
      region: 'collar',
    });
    expect(resetCollar.ok).toBe(true);
    expect(resetCollar.state.materials.regionMaterials.collar).toBeUndefined();
    expect(resetCollar.state.colors.regionColors.body).toBe('#B96C52');
    expect(resetCollar.state.prints).toHaveLength(1);

    // 9. reset_design restores all layers to initial defaults
    const resetAll = executeDesignAction(resetCollar.state, { type: 'reset_design' });
    expect(resetAll.ok).toBe(true);
    expect(resetAll.state).toEqual(INITIAL_DESIGN_STATE_SNAPSHOT);
  });

  it('rejects invalid parameters, unsupported operations, and stale revisions without mutating state', () => {
    const base = INITIAL_DESIGN_STATE_SNAPSHOT;

    const badColor = executeDesignAction(base, {
      type: 'set_color',
      region: 'body',
      color: 'not-a-hex',
    });
    expect(badColor.ok).toBe(false);
    if (!badColor.ok) expect(badColor.code).toBe('VALIDATION_ERROR');
    expect(badColor.state).toBe(base);

    const badRegion = executeDesignAction(base, {
      type: 'set_color',
      region: 'pocket' as 'body',
      color: '#153D32',
    });
    expect(badRegion.ok).toBe(false);
    if (!badRegion.ok) expect(badRegion.code).toBe('UNSUPPORTED_REGION');

    const badMaterial = executeDesignAction(base, {
      type: 'set_material',
      region: 'body',
      materialId: 'material-silk-invalid',
    });
    expect(badMaterial.ok).toBe(false);
    if (!badMaterial.ok) expect(badMaterial.code).toBe('INVALID_MATERIAL_ID');

    const badAsset = executeDesignAction(base, {
      type: 'add_print',
      assetId: 'missing-asset',
      position: 'front_center',
    });
    expect(badAsset.ok).toBe(false);
    if (!badAsset.ok) expect(badAsset.code).toBe('INVALID_ASSET_ID');

    const badRange = executeDesignAction(base, {
      type: 'set_material_properties',
      region: 'body',
      properties: { roughness: 9.9 },
    });
    expect(badRange.ok).toBe(false);
    if (!badRange.ok) expect(badRange.code).toBe('VALUE_OUT_OF_RANGE');

    const uiOnlyAction = executeDesignAction(
      base,
      { type: 'rotate_camera' } as unknown as ExecutableDesignAction,
      { source: 'ai' },
    );
    expect(uiOnlyAction.ok).toBe(false);
    if (!uiOnlyAction.ok) expect(uiOnlyAction.code).toBe('UNSUPPORTED_OPERATION');

    const malformed = executeDesignAction(base, null as unknown as ExecutableDesignAction);
    expect(malformed.ok).toBe(false);
    if (!malformed.ok) expect(malformed.code).toBe('VALIDATION_ERROR');

    const stale = executeDesignAction(
      base,
      { type: 'set_color', region: 'body', color: '#153D32' },
      { source: 'ai', expectedRevision: 0, currentRevision: 2 },
    );
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.code).toBe('CONFLICT');
    expect(stale.state).toBe(base);
  });

  it('executes multi-action batches atomically and rolls back completely when any action fails', () => {
    const failingBatch = executeDesignActionBatch(
      INITIAL_DESIGN_STATE_SNAPSHOT,
      [
        { type: 'set_color', region: 'body', color: '#153D32' },
        { type: 'set_material', region: 'body', materialId: 'nonexistent-fabric' },
      ],
      { source: 'ai', expectedRevision: 0, currentRevision: 0 },
    );
    expect(failingBatch.ok).toBe(false);
    if (!failingBatch.ok) {
      expect(failingBatch.code).toBe('INVALID_MATERIAL_ID');
      expect(failingBatch.failedIndex).toBe(1);
    }
    // First action must NOT leak into returned state on rollback
    expect(failingBatch.state).toBe(INITIAL_DESIGN_STATE_SNAPSHOT);

    const okBatch = executeDesignActionBatch(
      INITIAL_DESIGN_STATE_SNAPSHOT,
      [
        { type: 'set_color', region: 'body', color: '#153D32' },
        { type: 'set_material', region: 'collar', materialId: 'material-pique' },
      ],
      { source: 'ai', expectedRevision: 0, currentRevision: 0 },
    );
    expect(okBatch.ok).toBe(true);
    if (okBatch.ok) {
      expect(okBatch.appliedCount).toBe(2);
      expect(okBatch.changedLayers).toEqual(['colors', 'materials']);
      expect(okBatch.state.colors.regionColors.body).toBe('#153D32');
      expect(okBatch.state.materials.regionMaterials.collar).toBe('material-pique');
    }
  });

  it('routes manual and AI actions through the same Zustand store executor with revision, undo, and redo branching', () => {
    const store = useStudioSessionStore.getState();

    // Manual action
    const manualRes = store.executeAction(
      { type: 'set_color', region: 'body', color: '#B96C52' },
      { source: 'manual' },
    );
    expect(manualRes.ok).toBe(true);
    expect(useStudioSessionStore.getState().revision).toBe(1);
    expect(useStudioSessionStore.getState().lastAction).toEqual({
      type: 'set_color',
      source: 'manual',
      revision: 1,
    });

    // AI proposal batch at current revision 1
    const aiBatch = useStudioSessionStore.getState().executeActions(
      [
        { type: 'set_color', region: 'collar', color: '#153D32' },
        { type: 'set_material', region: 'body', materialId: 'material-pique' },
      ],
      { source: 'ai', expectedRevision: 1 },
    );
    expect(aiBatch.ok).toBe(true);
    expect(useStudioSessionStore.getState().revision).toBe(2);
    expect(useStudioSessionStore.getState().undoCount).toBe(2);
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBe('#153D32');
    expect(useStudioSessionStore.getState().materials.regionMaterials.body).toBe('material-pique');

    // Stale AI action fails with CONFLICT and does not increment revision
    const staleAi = useStudioSessionStore
      .getState()
      .executeAction(
        { type: 'set_color', region: 'sleeves', color: '#2A2925' },
        { source: 'ai', expectedRevision: 1 },
      );
    expect(staleAi.ok).toBe(false);
    if (!staleAi.ok) expect(staleAi.code).toBe('CONFLICT');
    expect(useStudioSessionStore.getState().revision).toBe(2);

    // Undo rolls back the entire AI batch in one step
    useStudioSessionStore.getState().undo();
    expect(useStudioSessionStore.getState().revision).toBe(1);
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBeUndefined();
    expect(useStudioSessionStore.getState().colors.regionColors.body).toBe('#B96C52');
    expect(useStudioSessionStore.getState().redoCount).toBe(1);

    // New action after undo clears redo branch (redo branching)
    const branched = useStudioSessionStore
      .getState()
      .executeAction({ type: 'set_color', region: 'sleeves', color: '#2A2925' });
    expect(branched.ok).toBe(true);
    expect(useStudioSessionStore.getState().redoCount).toBe(0);
    expect(useStudioSessionStore.getState().historyFuture).toHaveLength(0);
    expect(useStudioSessionStore.getState().colors.regionColors.sleeves).toBe('#2A2925');
  });
});
