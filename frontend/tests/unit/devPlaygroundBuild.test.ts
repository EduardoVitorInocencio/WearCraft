import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DEV_PLAYGROUND_PATH,
  isDevPlaygroundPath,
  normalizePathname,
  shouldRenderDevPlayground,
} from '../../src/app/devRoute.ts';
import {
  DEV_PLAYGROUND_BUILD_MARKER,
  validatePlaygroundRegistry,
  type PlaygroundEntry,
} from '../../src/features/devPlayground/playgroundRegistry.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(currentDir, '../..');

test('devRoute strictly requires development build flag to expose /dev/components', () => {
  assert.equal(DEV_PLAYGROUND_PATH, '/dev/components');
  assert.equal(normalizePathname('/dev/components/'), '/dev/components');
  assert.equal(normalizePathname('  /DEV/COMPONENTS  '), '/dev/components');
  assert.equal(normalizePathname('/'), '/');

  assert.equal(isDevPlaygroundPath('/dev/components'), true);
  assert.equal(isDevPlaygroundPath('/dev/components/'), true);
  assert.equal(isDevPlaygroundPath('/studio'), false);

  // Dev builds allow `/dev/components`; production builds (`isDevBuild = false`) never allow it
  assert.equal(shouldRenderDevPlayground('/dev/components', true), true);
  assert.equal(shouldRenderDevPlayground('/dev/components/', true), true);
  assert.equal(shouldRenderDevPlayground('/dev/components', false), false);
  assert.equal(shouldRenderDevPlayground('/dev/components/', false), false);
  assert.equal(shouldRenderDevPlayground('/', true), false);
});

test('validatePlaygroundRegistry detects duplicate ids, empty variants, and missing translations', () => {
  const validEntries: PlaygroundEntry[] = [
    {
      id: 'sample-button',
      name: 'Button',
      category: 'primitives',
      status: 'available',
      taskRef: 'P03-T003',
      description: { en: 'Sample button', 'pt-BR': 'Botão de exemplo' },
      variants: [
        {
          id: 'primary',
          label: { en: 'Primary', 'pt-BR': 'Primário' },
          render: () => null,
        },
      ],
    },
  ];
  assert.deepEqual(validatePlaygroundRegistry(validEntries), { valid: true, errors: [] });

  const invalidEntries: PlaygroundEntry[] = [
    {
      id: 'dup',
      name: 'First',
      category: 'primitives',
      status: 'available',
      taskRef: 'P03-T003',
      description: { en: 'Valid', 'pt-BR': '' },
      variants: [],
    },
    {
      id: 'dup',
      name: '',
      category: 'primitives',
      status: 'available',
      taskRef: 'P03-T003',
      description: { en: 'Valid', 'pt-BR': 'Válido' },
      variants: [
        { id: 'v1', label: { en: 'One', 'pt-BR': 'Um' }, render: () => null },
        { id: 'v1', label: { en: '', 'pt-BR': 'Dois' }, render: () => null },
      ],
    },
  ];

  const result = validatePlaygroundRegistry(invalidEntries);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('Duplicate playground entry id')));
  assert.ok(result.errors.some((e) => e.includes('both en and pt-BR descriptions')));
  assert.ok(result.errors.some((e) => e.includes('at least one variant')));
  assert.ok(result.errors.some((e) => e.includes('Duplicate variant id')));
  assert.ok(result.errors.some((e) => e.includes('both en and pt-BR labels')));
});

test('production build strictly excludes the temporary /dev/components Component Playground', () => {
  const assetsDir = resolve(frontendRoot, 'dist/assets');
  assert.ok(
    existsSync(assetsDir),
    'dist/assets not found — run `npm --prefix frontend run build` before contract verification',
  );

  const jsFiles = readdirSync(assetsDir).filter((file) => file.endsWith('.js'));
  assert.ok(jsFiles.length >= 1, 'Expected at least one compiled JS bundle in dist/assets');

  for (const file of jsFiles) {
    assert.ok(
      !file.toLowerCase().includes('playground'),
      `Production bundle emitted an unexpected playground chunk: ${file}`,
    );

    const content = readFileSync(resolve(assetsDir, file), 'utf8');
    for (const forbiddenMarker of [
      DEV_PLAYGROUND_BUILD_MARKER,
      'WearCraft Component Playground',
      'Component Playground do WearCraft',
      'Open Dev Component Playground',
    ]) {
      assert.equal(
        content.includes(forbiddenMarker),
        false,
        `Production JS bundle ${file} must not include dev-only playground marker "${forbiddenMarker}"`,
      );
    }
  }
});
