import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { PLAYGROUND_ENTRIES } from '../../src/features/devPlayground/playgroundEntries.ts';
import { validatePlaygroundRegistry } from '../../src/features/devPlayground/playgroundRegistry.ts';

const expectedP04Sources = {
  PanelContainer: 'frontend/src/components/ui/PanelContainer.tsx',
  SurfaceCard: 'frontend/src/components/ui/SurfaceCard.tsx',
  Badge: 'frontend/src/components/ui/Badge.tsx',
  StatusBanner: 'frontend/src/components/ui/StatusBanner.tsx',
  SegmentedTabs: 'frontend/src/components/ui/Tabs.tsx',
  SelectField: 'frontend/src/components/ui/Select.tsx',
  PopoverPanel: 'frontend/src/components/ui/Popover.tsx',
  Tooltip: 'frontend/src/components/ui/Tooltip.tsx',
  TooltipProvider: 'frontend/src/components/ui/Tooltip.tsx',
  FloatingToolDock: 'frontend/src/components/shared/FloatingToolDock.tsx',
  ContextualInspector: 'frontend/src/components/shared/ContextualInspector.tsx',
  MaterialControls: 'frontend/src/components/shared/MaterialControls.tsx',
  GarmentViewportFrame: 'frontend/src/components/shared/GarmentViewportFrame.tsx',
  AIAssistantTrigger: 'frontend/src/components/shared/AIAssistantTrigger.tsx',
  SavedDesignCard: 'frontend/src/components/shared/SavedDesignCard.tsx',
  RenameDesignDialog: 'frontend/src/components/shared/DesignDialogs.tsx',
  DeleteDesignDialog: 'frontend/src/components/shared/DesignDialogs.tsx',
  UnsavedChangesDialog: 'frontend/src/components/shared/DesignDialogs.tsx',
  ExportConfiguration: 'frontend/src/components/shared/ExportConfiguration.tsx',
} as const;

describe('P04 component registration', () => {
  it('covers every P04-T001 and P04-T002 component with a real source path and preview variant', () => {
    const p04Entries = PLAYGROUND_ENTRIES.filter(
      (entry) => entry.taskRef === 'P04-T001' || entry.taskRef === 'P04-T002',
    );
    const sources = p04Entries.flatMap((entry) => entry.componentSources ?? []);

    expect(validatePlaygroundRegistry(PLAYGROUND_ENTRIES)).toEqual({ valid: true, errors: [] });
    expect(Object.fromEntries(sources.map(({ name, sourcePath }) => [name, sourcePath]))).toEqual(
      expectedP04Sources,
    );
    expect(sources).toHaveLength(Object.keys(expectedP04Sources).length);

    for (const entry of p04Entries) {
      expect(entry.variants.length).toBeGreaterThan(0);
      for (const component of entry.componentSources ?? []) {
        expect(existsSync(resolve(process.cwd(), '..', component.sourcePath))).toBe(true);
      }
    }
  });

  it('rejects a P04 showcase with no component inventory or duplicate component names', () => {
    const example = PLAYGROUND_ENTRIES.find((entry) => entry.taskRef === 'P04-T001');
    expect(example).toBeDefined();
    const missing = { ...example!, componentSources: [] };
    const duplicate = {
      ...example!,
      componentSources: [example!.componentSources![0], example!.componentSources![0]],
    };

    expect(validatePlaygroundRegistry([missing]).errors).toContain(
      `P04 playground entry "${example!.id}" must list its component sources.`,
    );
    expect(
      validatePlaygroundRegistry([duplicate]).errors.some((error) =>
        error.includes('Duplicate component name'),
      ),
    ).toBe(true);
  });
});
