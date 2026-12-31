import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const uiDir = resolve(currentDir, '../../src/components/ui');

function listUiSourceFiles(): string[] {
  return readdirSync(uiDir)
    .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
    .sort();
}

test('shared UI primitives never import feature, store, service, rendering, or mock internals', () => {
  const forbiddenImportPatterns = [
    /from\s+['"][^'"]*features\//,
    /from\s+['"][^'"]*store\//,
    /from\s+['"][^'"]*services\//,
    /from\s+['"][^'"]*rendering\//,
    /from\s+['"][^'"]*mocks\//,
  ];

  const files = listUiSourceFiles();
  assert.ok(files.length >= 12, `Expected >= 12 files in components/ui, found ${files.length}`);

  for (const file of files) {
    const content = readFileSync(resolve(uiDir, file), 'utf8');
    for (const pattern of forbiddenImportPatterns) {
      assert.doesNotMatch(
        content,
        pattern,
        `Shared UI module ${file} must not import feature/business layer (${pattern})`,
      );
    }
  }
});

test('shared UI primitives avoid arbitrary hardcoded Tailwind hex color classes', () => {
  const arbitraryHexClassPattern = /(?:bg|text|border|ring|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/;

  for (const file of listUiSourceFiles()) {
    const content = readFileSync(resolve(uiDir, file), 'utf8');
    assert.doesNotMatch(
      content,
      arbitraryHexClassPattern,
      `Shared UI module ${file} must use design tokens rather than arbitrary hex classes`,
    );
  }
});

test('every Radix UI primitive exported in radixPrimitives.ts is wrapped under components/ui/', () => {
  const expectedPrimitives = [
    'AlertDialog',
    'Dialog',
    'DropdownMenu',
    'Label',
    'Popover',
    'Select',
    'Slider',
    'Slot',
    'Switch',
    'Tabs',
    'Tooltip',
  ];

  const wrapperSources = listUiSourceFiles()
    .filter((file) => file !== 'radixPrimitives.ts' && file !== 'index.ts')
    .map((file) => readFileSync(resolve(uiDir, file), 'utf8'))
    .join('\n');

  for (const primitive of expectedPrimitives) {
    const importRegex = new RegExp(`\\b${primitive}\\b`);
    assert.match(
      wrapperSources,
      importRegex,
      `Radix primitive "${primitive}" must be wrapped by a shared UI component under components/ui/`,
    );
  }
});
