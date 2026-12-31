import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(currentDir, '../..');
const repoRoot = resolve(frontendRoot, '..');

function sha256(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function collectLeafDirectories(dir: string): string[] {
  const entries = readdirSync(dir);
  const subdirs = entries
    .map((entry) => join(dir, entry))
    .filter((full) => statSync(full).isDirectory());

  if (subdirs.length === 0) {
    return [dir];
  }
  return subdirs.flatMap((sub) => collectLeafDirectories(sub));
}

test('all agent instruction mirrors match byte-for-byte via SHA-256', () => {
  const pairs: Array<[string, string]> = [
    ['AGENTS.md', 'GEMINI.md'],
    ['frontend/AGENTS.md', 'frontend/GEMINI.md'],
    ['backend/AGENTS.md', 'backend/GEMINI.md'],
  ];

  for (const [canonicalRel, mirrorRel] of pairs) {
    const canonicalPath = resolve(repoRoot, canonicalRel);
    const mirrorPath = resolve(repoRoot, mirrorRel);
    assert.ok(existsSync(canonicalPath), `Missing canonical instruction file: ${canonicalRel}`);
    assert.ok(existsSync(mirrorPath), `Missing mirror instruction file: ${mirrorRel}`);
    assert.equal(
      sha256(canonicalPath),
      sha256(mirrorPath),
      `Instruction mirror mismatch: ${canonicalRel} !== ${mirrorRel}`,
    );
  }
});

test('frontend scoped instructions stay consistent with root rules and P02 baseline', () => {
  const frontendInstructions = readFileSync(resolve(frontendRoot, 'AGENTS.md'), 'utf8');

  for (const requiredPhrase of [
    'AGENTS.md',
    'GEMINI.md',
    'SPEC.md',
    'Tailwind CSS v4',
    'contracts/openapi.yaml',
    'fail closed',
    'typecheck',
    'lint',
    'human validation before DONE',
  ]) {
    assert.ok(
      frontendInstructions.includes(requiredPhrase),
      `frontend/AGENTS.md should reference "${requiredPhrase}"`,
    );
  }
});

test('every empty frontend leaf directory is tracked with .gitkeep and populated directories omit it', () => {
  const roots = ['public', 'src', 'tests'].map((sub) => resolve(frontendRoot, sub));

  for (const root of roots) {
    for (const leaf of collectLeafDirectories(root)) {
      const files = readdirSync(leaf);
      const rel = relative(frontendRoot, leaf).replaceAll('\\', '/');
      const hasGitkeep = files.includes('.gitkeep');
      const nonGitkeepFiles = files.filter((f) => f !== '.gitkeep');

      if (nonGitkeepFiles.length === 0) {
        assert.equal(hasGitkeep, true, `Empty directory must contain .gitkeep: ${rel}`);
      } else {
        assert.equal(
          hasGitkeep,
          false,
          `Populated directory should not keep redundant .gitkeep: ${rel}`,
        );
      }
    }
  }
});

test('frontend/tests separates unit, integration and e2e test directories', () => {
  for (const sub of ['tests/unit', 'tests/integration', 'tests/e2e']) {
    assert.ok(existsSync(resolve(frontendRoot, sub)), `Missing directory: ${sub}`);
  }
  assert.ok(
    existsSync(resolve(frontendRoot, 'tests/e2e/.gitkeep')),
    'tests/e2e must be tracked with .gitkeep until Playwright setup in P09',
  );
});
