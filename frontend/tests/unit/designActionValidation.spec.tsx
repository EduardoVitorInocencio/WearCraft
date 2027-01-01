import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import {
  buildApiErrorEnvelope,
  useStudioSessionStore,
  validateDesignActionInput,
  type ExecutableDesignAction,
} from '../../src/store/index.ts';
import { ERROR_CODES } from '../../src/types/api.ts';

describe('P07-T011 validation rules and error handling', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('validates all action categories and returns canonical API error envelopes', () => {
    // 1. Valid actions pass
    expect(
      validateDesignActionInput({ type: 'set_color', region: 'body', color: '#B96C52' }).ok,
    ).toBe(true);
    expect(
      validateDesignActionInput({
        type: 'set_material',
        region: 'collar',
        materialId: 'material-pique',
      }).ok,
    ).toBe(true);
    expect(
      validateDesignActionInput({
        type: 'add_print',
        assetId: 'print-starter-react',
        position: 'front_center',
        scale: 1.2,
      }).ok,
    ).toBe(true);
    expect(
      validateDesignActionInput({
        type: 'set_pattern',
        assetId: 'pattern-stripes',
        repeat: { u: 2, v: 2 },
        scale: 1,
        rotation: 0,
      }).ok,
    ).toBe(true);

    // 2. Invalid / unsupported cases produce canonical { error: { code, message, details?, requestId? } }
    const cases: Array<{
      input: unknown;
      context?: Parameters<typeof validateDesignActionInput>[1];
      expectedCode: (typeof ERROR_CODES)[number];
    }> = [
      { input: null, expectedCode: 'VALIDATION_ERROR' },
      { input: {}, expectedCode: 'INVALID_ACTION_TYPE' },
      { input: { type: 'delete_mesh' }, expectedCode: 'UNSUPPORTED_OPERATION' },
      {
        input: { type: 'reset_design' },
        context: { source: 'ai' },
        expectedCode: 'UNSUPPORTED_OPERATION',
      },
      {
        input: { type: 'set_color', region: 'pocket', color: '#153D32' },
        expectedCode: 'UNSUPPORTED_REGION',
      },
      {
        input: { type: 'set_color', region: 'body', color: 'red' },
        expectedCode: 'VALIDATION_ERROR',
      },
      {
        input: { type: 'set_material', region: 'body', materialId: 'velvet' },
        expectedCode: 'INVALID_MATERIAL_ID',
      },
      {
        input: { type: 'set_material_properties', region: 'body', properties: { roughness: 42 } },
        expectedCode: 'VALUE_OUT_OF_RANGE',
      },
      {
        input: {
          type: 'set_material_properties',
          region: 'body',
          properties: { transmission: 0.5 },
        },
        expectedCode: 'UNSUPPORTED_OPERATION',
      },
      {
        input: {
          type: 'set_texture',
          region: 'body',
          textureType: 'normal',
          assetId: 'missing-tex',
        },
        expectedCode: 'INVALID_ASSET_ID',
      },
      {
        input: { type: 'add_print', assetId: 'missing-print', position: 'front_center' },
        expectedCode: 'INVALID_ASSET_ID',
      },
      {
        input: { type: 'set_pattern_scale', scale: 99 },
        expectedCode: 'VALUE_OUT_OF_RANGE',
      },
      {
        input: { type: 'set_color', region: 'body', color: '#153D32' },
        context: { expectedRevision: 0, currentRevision: 3, requestId: 'req-42' },
        expectedCode: 'REVISION_CONFLICT',
      },
    ];

    for (const c of cases) {
      const res = validateDesignActionInput(c.input, c.context);
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.envelope.error.code).toBe(c.expectedCode);
        expect(ERROR_CODES).toContain(res.envelope.error.code);
        expect(res.envelope.error.message.length).toBeGreaterThan(5);
        expect(res.envelope.error.message).not.toMatch(/at\s+\w+\s*\(/);
      }
    }

    const withReqId = buildApiErrorEnvelope('VALIDATION_ERROR', 'Bad value', { field: 'x' }, 'r1');
    expect(withReqId).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Bad value',
        details: { field: 'x' },
        requestId: 'r1',
      },
    });
  });

  it('preserves design state on failed execution, records lastError envelope, and surfaces dismissible banner in StudioShell', async () => {
    const user = userEvent.setup();
    const i18n = createWearCraftI18nSync({ initialLocale: 'en' });

    useStudioSessionStore.getState().executeAction({
      type: 'set_color',
      region: 'body',
      color: '#B96C52',
    });
    expect(useStudioSessionStore.getState().revision).toBe(1);
    expect(useStudioSessionStore.getState().lastError).toBeNull();

    render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={() => {}} />
      </I18nextProvider>,
    );

    // Dispatch an invalid AI action — state and revision must stay untouched, error banner appears
    act(() => {
      const res = useStudioSessionStore
        .getState()
        .executeAction(
          { type: 'set_material', region: 'body', materialId: 'invalid-silk' },
          { source: 'ai' },
        );
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errorEnvelope.error.code).toBe('INVALID_MATERIAL_ID');
      }
    });

    expect(useStudioSessionStore.getState().revision).toBe(1);
    expect(useStudioSessionStore.getState().colors.regionColors.body).toBe('#B96C52');
    expect(useStudioSessionStore.getState().lastError?.error.code).toBe('INVALID_MATERIAL_ID');

    expect(screen.getByText('Action could not be applied')).toBeInTheDocument();
    expect(
      screen.getByText('The selected fabric material is not in the catalog.'),
    ).toBeInTheDocument();

    // Dismissing clears the banner
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(useStudioSessionStore.getState().lastError).toBeNull();
    expect(screen.queryByText('Action could not be applied')).not.toBeInTheDocument();

    // Unsupported operation sets lastError and subsequent valid edit clears it automatically
    act(() => {
      useStudioSessionStore
        .getState()
        .executeAction({ type: 'unknown_op' } as unknown as ExecutableDesignAction);
    });
    expect(useStudioSessionStore.getState().lastError?.error.code).toBe('UNSUPPORTED_OPERATION');

    act(() => {
      useStudioSessionStore.getState().executeAction({
        type: 'set_color',
        region: 'collar',
        color: '#153D32',
      });
    });
    expect(useStudioSessionStore.getState().lastError).toBeNull();
    expect(useStudioSessionStore.getState().revision).toBe(2);
  });
});
