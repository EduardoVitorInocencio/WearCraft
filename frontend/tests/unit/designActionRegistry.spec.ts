import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  DESIGN_ACTION_CAPABILITY_REGISTRY,
  executeDesignAction,
  getCapabilityByAction,
  getCapabilityById,
  INITIAL_DESIGN_STATE_SNAPSHOT,
  isCapabilityAvailableToAi,
  listAiAvailableCapabilities,
  listUiOnlyCapabilities,
  validateActionAgainstRegistry,
} from '../../src/store/index.ts';

describe('P07-T009 design action registry and capability contracts', () => {
  it('registers all 28 capabilities matching AI_CAPABILITIES_SPEC and design-action.schema.json', () => {
    expect(DESIGN_ACTION_CAPABILITY_REGISTRY).toHaveLength(28);

    const uniqueIds = new Set(DESIGN_ACTION_CAPABILITY_REGISTRY.map((c) => c.id));
    const uniqueActions = new Set(DESIGN_ACTION_CAPABILITY_REGISTRY.map((c) => c.action));
    expect(uniqueIds.size).toBe(28);
    expect(uniqueActions.size).toBe(28);

    // Every capability has complete contract metadata
    for (const cap of DESIGN_ACTION_CAPABILITY_REGISTRY) {
      expect(cap.description.length).toBeGreaterThan(5);
      expect(cap.relatedTask).toMatch(/^P07-T0\d\d$/);
      expect(cap.relatedTests).toBeTruthy();
      expect(cap.expectedStateChanges).toBeTruthy();
      expect(cap.availableToAi).toBe(isCapabilityAvailableToAi(cap));
    }

    // Verify 1:1 coverage with all 25 discriminated DesignAction variants in contracts/schemas/design-action.schema.json
    const schemaPath = resolve(process.cwd(), '../contracts/schemas/design-action.schema.json');
    const schema = JSON.parse(readFileSync(schemaPath, 'utf8')) as {
      oneOf: Array<{ $ref: string }>;
      $defs: Record<string, { properties?: { type?: { const?: string } } }>;
    };

    const schemaActionTypes = schema.oneOf.map((entry) => {
      const defKey = entry.$ref.replace('#/$defs/', '');
      return schema.$defs[defKey]?.properties?.type?.const;
    });
    expect(schemaActionTypes).toHaveLength(25);
    for (const actionType of schemaActionTypes) {
      expect(actionType).toBeTruthy();
      expect(getCapabilityByAction(actionType!)).not.toBeNull();
    }

    expect(getCapabilityById('CAP-COLOR-001')?.action).toBe('set_color');
    expect(getCapabilityById('CAP-MATERIAL-001')?.readOnly).toBe(true);
  });

  it('enforces the 6-precondition AI availability rule and separates UI-only capabilities', () => {
    const aiCapabilities = listAiAvailableCapabilities();
    const uiOnlyCapabilities = listUiOnlyCapabilities();

    expect(aiCapabilities).toHaveLength(23);
    expect(uiOnlyCapabilities.map((c) => c.action)).toEqual([
      'reset_design',
      'reset_region',
      'reset_property',
      'undo',
      'redo',
    ]);

    // Every mutating AI-available capability must require user confirmation
    for (const cap of aiCapabilities) {
      expect(cap.uiOnly).toBe(false);
      if (!cap.readOnly) {
        expect(cap.requiresConfirmation).toBe(true);
      }
    }

    // Removing any single precondition from the 6-precondition checklist disables AI availability
    const sample = getCapabilityByAction('set_color')!;
    expect(isCapabilityAvailableToAi(sample)).toBe(true);

    const checklistKeys = [
      'manualImplemented',
      'actionContractDefined',
      'validationImplemented',
      'renderingWorking',
      'testsPassing',
      'humanApproved',
    ] as const;

    for (const key of checklistKeys) {
      expect(
        isCapabilityAvailableToAi({
          ...sample,
          availabilityChecklist: { ...sample.availabilityChecklist, [key]: false },
        }),
      ).toBe(false);
    }
  });

  it('blocks UI-only actions from AI execution while permitting manual execution', () => {
    expect(validateActionAgainstRegistry('set_color', 'ai').ok).toBe(true);
    expect(validateActionAgainstRegistry('reset_design', 'manual').ok).toBe(true);

    const aiResetCheck = validateActionAgainstRegistry('reset_design', 'ai');
    expect(aiResetCheck.ok).toBe(false);
    if (!aiResetCheck.ok) expect(aiResetCheck.code).toBe('UNSUPPORTED_OPERATION');

    const aiResetExec = executeDesignAction(
      INITIAL_DESIGN_STATE_SNAPSHOT,
      { type: 'reset_design' },
      { source: 'ai' },
    );
    expect(aiResetExec.ok).toBe(false);
    if (!aiResetExec.ok) expect(aiResetExec.code).toBe('UNSUPPORTED_OPERATION');

    const manualResetExec = executeDesignAction(
      INITIAL_DESIGN_STATE_SNAPSHOT,
      { type: 'reset_design' },
      { source: 'manual' },
    );
    expect(manualResetExec.ok).toBe(true);
  });
});
