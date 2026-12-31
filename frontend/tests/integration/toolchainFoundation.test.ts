import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AlertDialog,
  Dialog,
  DropdownMenu,
  Label,
  Popover,
  Select,
  Slider,
  Slot,
  Switch,
  Tabs,
  Tooltip,
} from '../../src/components/ui/radixPrimitives.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(currentDir, '../..');

test('Radix UI accessible primitives are importable with expected component structures', () => {
  const primitives: Record<string, unknown> = {
    'Dialog.Root': Dialog.Root,
    'Dialog.Trigger': Dialog.Trigger,
    'Dialog.Content': Dialog.Content,
    'Dialog.Title': Dialog.Title,
    'AlertDialog.Root': AlertDialog.Root,
    'AlertDialog.Action': AlertDialog.Action,
    'AlertDialog.Cancel': AlertDialog.Cancel,
    'Tooltip.Provider': Tooltip.Provider,
    'Tooltip.Root': Tooltip.Root,
    'Tooltip.Trigger': Tooltip.Trigger,
    'Tooltip.Content': Tooltip.Content,
    'Tabs.Root': Tabs.Root,
    'Tabs.List': Tabs.List,
    'Tabs.Trigger': Tabs.Trigger,
    'Tabs.Content': Tabs.Content,
    'Switch.Root': Switch.Root,
    'Switch.Thumb': Switch.Thumb,
    'Select.Root': Select.Root,
    'Select.Trigger': Select.Trigger,
    'Select.Content': Select.Content,
    'Select.Item': Select.Item,
    'Slider.Root': Slider.Root,
    'Slider.Track': Slider.Track,
    'Slider.Range': Slider.Range,
    'Slider.Thumb': Slider.Thumb,
    'Popover.Root': Popover.Root,
    'Popover.Trigger': Popover.Trigger,
    'Popover.Content': Popover.Content,
    'DropdownMenu.Root': DropdownMenu.Root,
    'DropdownMenu.Trigger': DropdownMenu.Trigger,
    'DropdownMenu.Content': DropdownMenu.Content,
    'Label.Root': Label.Root,
    'Slot.Root': Slot.Root,
  };

  for (const [name, component] of Object.entries(primitives)) {
    assert.notEqual(component, undefined, `Expected Radix UI primitive ${name} to be defined`);
  }
});

test('Tailwind CSS v4 compiles utility classes into the production CSS bundle', () => {
  const assetsDir = resolve(frontendRoot, 'dist/assets');
  assert.ok(
    existsSync(assetsDir),
    'Run `npm run build` before toolchainFoundation integration tests.',
  );

  const cssFiles = readdirSync(assetsDir).filter((name) => name.endsWith('.css'));
  assert.ok(cssFiles.length >= 1, 'Expected at least one compiled CSS bundle in dist/assets');

  const compiledCss = cssFiles
    .map((file) => readFileSync(resolve(assetsDir, file), 'utf8'))
    .join('\n');

  assert.match(compiledCss, /\.min-h-screen\b/, 'Expected compiled .min-h-screen utility');
  assert.match(compiledCss, /\.flex-col\b/, 'Expected compiled .flex-col utility');
  assert.match(compiledCss, /\.font-semibold\b/, 'Expected compiled .font-semibold utility');
});
