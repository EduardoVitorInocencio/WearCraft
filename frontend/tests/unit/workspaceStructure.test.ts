import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(currentDir, '../..');

function readJson<T>(relativePath: string): T {
  const raw = readFileSync(resolve(frontendRoot, relativePath), 'utf8');
  const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '');
  return JSON.parse(stripped) as T;
}

test('frontend directory structure matches REPOSITORY_STRUCTURE.md', () => {
  const requiredDirs = [
    'public/materials',
    'public/models',
    'public/patterns',
    'public/prints',
    'public/textures',
    'src/app',
    'src/components/layout',
    'src/components/shared',
    'src/components/ui',
    'src/config',
    'src/features',
    'src/hooks',
    'src/i18n/locales/en',
    'src/i18n/locales/pt-BR',
    'src/mocks/fixtures',
    'src/mocks/handlers',
    'src/rendering/camera',
    'src/rendering/decals',
    'src/rendering/lighting',
    'src/rendering/materials',
    'src/rendering/models',
    'src/rendering/scene',
    'src/rendering/textures',
    'src/services',
    'src/store',
    'src/styles',
    'src/types',
    'src/utils',
    'tests/unit',
    'tests/integration',
    'tests/e2e',
  ];

  for (const rel of requiredDirs) {
    assert.ok(
      existsSync(resolve(frontendRoot, rel)),
      `Missing required frontend directory: ${rel}`,
    );
  }

  // Only the P06-T001 approved T-shirt GLB and its CC-BY-4.0 attribution live in public/models
  const modelFiles = readdirSync(resolve(frontendRoot, 'public/models'))
    .filter((name) => name !== '.gitkeep')
    .sort();
  assert.deepEqual(modelFiles, ['CREDITS.md', 't_shirt.glb']);
});

test('package.json defines required P02-T001 core dependencies and scripts', () => {
  const pkg = readJson<{
    type: string;
    scripts: Record<string, string>;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  }>('package.json');

  assert.equal(pkg.type, 'module');
  assert.ok(pkg.scripts.dev);
  assert.ok(pkg.scripts.build);
  assert.ok(pkg.scripts.typecheck);
  assert.ok(pkg.dependencies.react);
  assert.ok(pkg.dependencies['react-dom']);
  assert.ok(pkg.devDependencies.vite);
  assert.ok(pkg.devDependencies.typescript);
  assert.ok(pkg.devDependencies['@vitejs/plugin-react']);
});

test('TypeScript configurations enforce strict mode and erasable syntax', () => {
  const appTs = readJson<{ compilerOptions: Record<string, unknown> }>('tsconfig.app.json');
  const nodeTs = readJson<{ compilerOptions: Record<string, unknown> }>('tsconfig.node.json');

  for (const [name, cfg] of [
    ['tsconfig.app.json', appTs],
    ['tsconfig.node.json', nodeTs],
  ] as const) {
    assert.equal(cfg.compilerOptions.strict, true, `${name} must enable strict mode`);
    assert.equal(cfg.compilerOptions.noEmit, true, `${name} must set noEmit`);
    assert.equal(
      cfg.compilerOptions.erasableSyntaxOnly,
      true,
      `${name} must enforce erasableSyntaxOnly`,
    );
  }
});
