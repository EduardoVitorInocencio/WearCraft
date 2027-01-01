import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import { MAX_DESIGN_HISTORY_DEPTH, useStudioSessionStore } from '../../src/store/index.ts';

describe('P07-T010 undo, redo, bounded history, and design reset', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('caps history at MAX_DESIGN_HISTORY_DEPTH and never creates history steps on failed edits', () => {
    const store = useStudioSessionStore.getState();

    // Failed edit must not create a history step or increment revision
    const failed = store.executeAction({
      type: 'set_color',
      region: 'body',
      color: 'invalid-hex',
    });
    expect(failed.ok).toBe(false);
    expect(useStudioSessionStore.getState().revision).toBe(0);
    expect(useStudioSessionStore.getState().historyPast).toHaveLength(0);
    expect(useStudioSessionStore.getState().undoCount).toBe(0);

    // Exceeding MAX_DESIGN_HISTORY_DEPTH bounds historyPast cleanly
    const colors = ['#B96C52', '#153D32'];
    for (let i = 0; i < MAX_DESIGN_HISTORY_DEPTH + 6; i += 1) {
      useStudioSessionStore.getState().executeAction({
        type: 'set_color',
        region: 'body',
        color: colors[i % 2],
      });
    }

    expect(useStudioSessionStore.getState().historyPast).toHaveLength(MAX_DESIGN_HISTORY_DEPTH);
    expect(useStudioSessionStore.getState().undoCount).toBe(MAX_DESIGN_HISTORY_DEPTH);
    expect(useStudioSessionStore.getState().revision).toBe(MAX_DESIGN_HISTORY_DEPTH + 6);
  });

  it('supports undoable resetProperty, resetRegion, and resetDesign while clearing redo on new edits', () => {
    const s = useStudioSessionStore.getState();
    s.executeAction({ type: 'set_color', region: 'body', color: '#B96C52' });
    s.executeAction({ type: 'set_material', region: 'body', materialId: 'material-pique' });
    s.executeAction({ type: 'set_color', region: 'collar', color: '#153D32' });
    s.executeAction({
      type: 'add_print',
      assetId: 'print-starter-antigravity',
      position: 'front_center',
    });

    // Reset only body color
    const propRes = useStudioSessionStore.getState().resetProperty('body', 'color');
    expect(propRes.ok).toBe(true);
    expect(useStudioSessionStore.getState().colors.regionColors.body).toBeUndefined();
    expect(useStudioSessionStore.getState().materials.regionMaterials.body).toBe('material-pique');
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBe('#153D32');

    // Reset entire collar region
    const regRes = useStudioSessionStore.getState().resetRegion('collar');
    expect(regRes.ok).toBe(true);
    expect(useStudioSessionStore.getState().colors.regionColors.collar).toBeUndefined();
    expect(useStudioSessionStore.getState().prints).toHaveLength(1);

    // Full design reset
    const fullRes = useStudioSessionStore.getState().resetDesign();
    expect(fullRes.ok).toBe(true);
    expect(useStudioSessionStore.getState().materials.regionMaterials.body).toBeUndefined();
    expect(useStudioSessionStore.getState().prints).toHaveLength(0);

    // Undo restores state before full reset
    useStudioSessionStore.getState().undo();
    expect(useStudioSessionStore.getState().materials.regionMaterials.body).toBe('material-pique');
    expect(useStudioSessionStore.getState().prints).toHaveLength(1);
    expect(useStudioSessionStore.getState().redoCount).toBe(1);

    // New edit after undo clears redo branch
    useStudioSessionStore.getState().executeAction({
      type: 'set_color',
      region: 'sleeves',
      color: '#2A2925',
    });
    expect(useStudioSessionStore.getState().redoCount).toBe(0);
    expect(useStudioSessionStore.getState().historyFuture).toHaveLength(0);
  });

  it('connects Reset panel (property, region, confirmed full reset) and Ctrl+Z / Ctrl+Shift+Z in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    useStudioSessionStore.getState().executeAction({
      type: 'set_color',
      region: 'body',
      color: '#B96C52',
    });
    useStudioSessionStore.getState().executeAction({
      type: 'set_material',
      region: 'body',
      materialId: 'material-pique',
    });

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-body-color', '#B96C52');
    expect(scene).toHaveAttribute('data-body-material', 'material-pique');

    // Open Reset panel
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    const resetPanel = screen.getByRole('region', { name: 'Reset' });

    // Full reset requires confirmation click
    await user.click(within(resetPanel).getByRole('button', { name: 'Reset entire design' }));
    await user.click(within(resetPanel).getByRole('button', { name: 'Confirm reset' }));
    expect(scene).toHaveAttribute('data-body-material', 'material-cotton');

    // Ctrl+Z undoes the full reset
    await user.keyboard('{Control>}z{/Control}');
    expect(scene).toHaveAttribute('data-body-material', 'material-pique');

    // Ctrl+Shift+Z redoes the full reset
    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
    expect(scene).toHaveAttribute('data-body-material', 'material-cotton');
  });
});
