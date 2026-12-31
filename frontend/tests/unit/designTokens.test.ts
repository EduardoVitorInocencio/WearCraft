import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BREAKPOINTS_PX,
  GARMENT_SWATCH_TOKENS,
  LAYOUT_SIZING_PX,
  MOTION_TOKENS,
  PRIMITIVE_COLORS,
  RADIUS_SCALE_PX,
  SEMANTIC_COLORS,
  SPACING_SCALE_PX,
  TYPOGRAPHY_TOKENS,
} from '../../src/styles/tokens.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(currentDir, '../..');
const repoRoot = resolve(frontendRoot, '..');

interface TokenLeaf {
  $type: string;
  $value: string | number | string[];
  $description?: string;
}

interface TokenFile {
  $metadata: {
    figma: {
      fileKey: string;
      auditedPages: Array<{ id: string; name: string }>;
      excludedSources: Array<{ id: string; name: string }>;
    };
  };
  primitive: Record<string, Record<string, unknown>>;
  semantic: {
    light: Record<string, TokenLeaf>;
    dark: Record<string, TokenLeaf>;
  };
  spacing: {
    scale: Record<string, TokenLeaf>;
    semantic: Record<string, TokenLeaf>;
  };
  sizing: Record<string, TokenLeaf>;
  radius: {
    scale: Record<string, TokenLeaf>;
    semantic: Record<string, TokenLeaf>;
  };
  typography: {
    fontFamily: Record<string, TokenLeaf>;
    fontWeight: Record<string, TokenLeaf>;
  };
  breakpoint: Record<string, TokenLeaf>;
  motion: {
    duration: Record<string, TokenLeaf>;
    easing: Record<string, TokenLeaf>;
  };
}

function loadTokenFile(): TokenFile {
  const tokenPath = resolve(repoRoot, 'design/tokens/wearcraft.tokens.json');
  assert.ok(existsSync(tokenPath), 'Missing design/tokens/wearcraft.tokens.json');
  return JSON.parse(readFileSync(tokenPath, 'utf8')) as TokenFile;
}

function resolveAlias(root: unknown, reference: string): string {
  if (!reference.startsWith('{') || !reference.endsWith('}')) {
    return reference;
  }
  const path = reference.slice(1, -1).split('.');
  let current: unknown = root;
  for (const segment of path) {
    assert.ok(
      current && typeof current === 'object' && segment in current,
      `Unresolved token reference: ${reference}`,
    );
    current = (current as Record<string, unknown>)[segment];
  }
  assert.ok(
    current && typeof current === 'object' && '$value' in current,
    `Token reference does not point to a leaf: ${reference}`,
  );
  const resolved = (current as TokenLeaf).$value;
  if (typeof resolved !== 'string') {
    assert.fail(`Expected string value for ${reference}`);
  }
  return resolved;
}

function relativeLuminance(hex: string): number {
  const normalized = hex.replace('#', '');
  assert.equal(normalized.length, 6, `Invalid hex color: ${hex}`);
  const channels = [0, 2, 4].map((offset) => {
    const srgb = Number.parseInt(normalized.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test('design/tokens/wearcraft.tokens.json records canonical Figma pages and excludes Prototype Archive', () => {
  const tokens = loadTokenFile();
  assert.equal(tokens.$metadata.figma.fileKey, 'sVORBVqngWbcoMSmAMQgQO');

  const auditedIds = tokens.$metadata.figma.auditedPages.map((page) => page.id);
  assert.deepEqual(auditedIds, ['3:5', '3:8', '3:11']);

  const excludedIds = tokens.$metadata.figma.excludedSources.map((source) => source.id);
  assert.ok(excludedIds.includes('3:10'), 'Prototype Archive (3:10) must be explicitly excluded');
  assert.ok(excludedIds.includes('11:649'), 'Previous variants (11:649) must be excluded');
  assert.ok(excludedIds.includes('11:650'), 'Previous composite library (11:650) must be excluded');
  assert.ok(
    existsSync(resolve(repoRoot, 'design/references/FIGMA_TOKEN_AUDIT.md')),
    'Missing design/references/FIGMA_TOKEN_AUDIT.md',
  );
});

test('audited Figma primitive and semantic tokens match across JSON, TypeScript registry, and CSS', () => {
  const tokens = loadTokenFile();
  const css = readFileSync(resolve(frontendRoot, 'src/styles/tokens.css'), 'utf8');

  // Verify required audited Figma primitive hex values
  const requiredPrimitives: Array<[string, string]> = [
    ['--brand-forest-900', '#153D32'],
    ['--brand-forest-950', '#0B3028'],
    ['--brand-terracotta-500', '#B96C52'],
    ['--brand-terracotta-700', '#904B34'],
    ['--neutral-ivory', '#F7F3EF'],
    ['--neutral-sand', '#E5DED5'],
    ['--neutral-white', '#FFFFFF'],
    ['--neutral-charcoal', '#1C1C19'],
    ['--neutral-muted', '#605E5B'],
    ['--neutral-border', '#E6E2DE'],
    ['--swatch-olive', '#586646'],
    ['--swatch-navy', '#1A2942'],
    ['--feedback-error', '#BA1A1A'],
    ['--feedback-success', '#28774F'],
    ['--feedback-warning', '#925615'],
    ['--dark-background', '#161D1A'],
    ['--dark-surface', '#222B26'],
    ['--dark-elevated', '#2C3932'],
    ['--dark-foreground', '#F7F3EF'],
    ['--dark-muted', '#C3CDC5'],
    ['--dark-border', '#48574D'],
    ['--dark-primary', '#A8D0B9'],
    ['--dark-accent', '#E7A78F'],
    ['--dark-error', '#FFB4AA'],
    ['--dark-success', '#8BDBAD'],
    ['--dark-warning', '#F1C17A'],
  ];

  for (const [cssVar, expectedHex] of requiredPrimitives) {
    const pattern = new RegExp(`${cssVar}:\\s*${expectedHex};`, 'i');
    assert.match(css, pattern, `tokens.css must map ${cssVar} to ${expectedHex}`);
  }

  // Verify primitive TS exports match Figma values
  assert.equal(PRIMITIVE_COLORS.brand.forest900, '#153D32');
  assert.equal(PRIMITIVE_COLORS.brand.forest950, '#0B3028');
  assert.equal(PRIMITIVE_COLORS.brand.terracotta500, '#B96C52');
  assert.equal(PRIMITIVE_COLORS.brand.terracotta700, '#904B34');
  assert.equal(PRIMITIVE_COLORS.neutral.ivory, '#F7F3EF');
  assert.equal(PRIMITIVE_COLORS.neutral.sand, '#E5DED5');
  assert.equal(PRIMITIVE_COLORS.neutral.charcoal, '#1C1C19');

  // Verify every semantic alias in JSON resolves to the exact TS semantic token value
  for (const mode of ['light', 'dark'] as const) {
    const jsonMode = tokens.semantic[mode];
    const tsMode = SEMANTIC_COLORS[mode];

    assert.deepEqual(
      Object.keys(jsonMode).sort(),
      Object.keys(tsMode).sort(),
      `Semantic ${mode} keys must match between JSON and tokens.ts`,
    );

    for (const [key, leaf] of Object.entries(jsonMode)) {
      assert.equal(typeof leaf.$value, 'string');
      assert.ok(
        (leaf.$value as string).startsWith('{primitive.'),
        `Semantic token ${mode}.${key} must alias a primitive token, got ${String(leaf.$value)}`,
      );
      const resolvedHex = resolveAlias(tokens, leaf.$value as string);
      assert.equal(
        resolvedHex.toUpperCase(),
        tsMode[key as keyof typeof tsMode].toUpperCase(),
        `Mismatch for semantic.${mode}.${key}`,
      );
    }
  }
});

test('semantic color pairs satisfy WCAG AA contrast (>= 4.5:1) in both light and dark modes', () => {
  for (const mode of ['light', 'dark'] as const) {
    const palette = SEMANTIC_COLORS[mode];
    const pairs: Array<[string, string, string]> = [
      ['foreground on background', palette.foreground, palette.background],
      ['foreground on surface', palette.foreground, palette.surface],
      ['foregroundMuted on background', palette.foregroundMuted, palette.background],
      ['foregroundMuted on surface', palette.foregroundMuted, palette.surface],
      ['onPrimary on primary', palette.onPrimary, palette.primary],
      ['onPrimary on primaryHover', palette.onPrimary, palette.primaryHover],
      ['onDestructive on destructive', palette.onDestructive, palette.destructive],
      ['destructive on surface', palette.destructive, palette.surface],
      ['success on surface', palette.success, palette.surface],
      ['warning on surface', palette.warning, palette.surface],
      ['aiAccent on surface', palette.aiAccent, palette.surface],
    ];

    for (const [label, fg, bg] of pairs) {
      const ratio = contrastRatio(fg, bg);
      assert.ok(
        ratio >= 4.5,
        `${mode} mode contrast failed WCAG AA for ${label}: ${fg} on ${bg} (${ratio.toFixed(2)}:1)`,
      );
    }
  }
});

test('dark mode CSS overrides reference primitives and never alter garment swatch tokens', () => {
  const tokens = loadTokenFile();
  const css = readFileSync(resolve(frontendRoot, 'src/styles/tokens.css'), 'utf8');

  const darkBlockMatch = css.match(/\[data-theme='dark'\],\s*\.dark\s*\{([\s\S]*?)\}/);
  assert.ok(darkBlockMatch, 'tokens.css must define a [data-theme="dark"], .dark block');
  const darkBlock = darkBlockMatch[1]!;

  // Garment swatches must NEVER be redefined in dark mode
  assert.doesNotMatch(
    darkBlock,
    /--swatch-/,
    'Dark theme block must never override theme-independent garment --swatch-* variables',
  );

  // Semantic color assignments inside dark block must reference CSS variable primitives, not raw hex
  const darkColorDecls = [...darkBlock.matchAll(/--([a-z-]+):\s*([^;]+);/g)].filter(
    ([, name]) => !name!.startsWith('wc-shadow-'),
  );
  assert.ok(darkColorDecls.length >= 18, 'Expected at least 18 semantic dark color declarations');
  for (const [, name, value] of darkColorDecls) {
    assert.match(
      value!.trim(),
      /^var\(--dark-/,
      `Dark semantic token --${name} must alias a --dark-* primitive variable, got ${value}`,
    );
  }

  // Garment swatches in JSON match TS exports
  const jsonSwatches = tokens.primitive.swatch as Record<string, TokenLeaf | string>;
  for (const [swatchKey, expectedHex] of Object.entries(GARMENT_SWATCH_TOKENS)) {
    const entry = jsonSwatches[swatchKey];
    assert.ok(entry && typeof entry === 'object', `Missing swatch.${swatchKey} in JSON`);
    assert.equal((entry.$value as string).toUpperCase(), expectedHex.toUpperCase());
  }
});

test('spacing, sizing, radii, typography, breakpoints, and motion match audited Figma scales', () => {
  const tokens = loadTokenFile();
  const css = readFileSync(resolve(frontendRoot, 'src/styles/tokens.css'), 'utf8');

  assert.deepEqual([...SPACING_SCALE_PX], [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]);
  const jsonSpacingValues = Object.values(tokens.spacing.scale)
    .map((leaf) => Number.parseInt(String(leaf.$value), 10))
    .sort((a, b) => a - b);
  assert.deepEqual(jsonSpacingValues, [...SPACING_SCALE_PX]);

  assert.deepEqual(
    Object.values(RADIUS_SCALE_PX).sort((a, b) => a - b),
    [0, 4, 6, 8, 12, 16, 24, 9999],
  );
  assert.equal(LAYOUT_SIZING_PX.touchTarget, 44);
  assert.equal(LAYOUT_SIZING_PX.control, 40);
  assert.equal(LAYOUT_SIZING_PX.icon, 20);
  assert.equal(LAYOUT_SIZING_PX.inspector, 320);
  assert.equal(LAYOUT_SIZING_PX.aiDrawer, 384);

  assert.deepEqual(BREAKPOINTS_PX, { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 });
  assert.equal(TYPOGRAPHY_TOKENS.fontFamily.display, 'Mulish');
  assert.equal(TYPOGRAPHY_TOKENS.fontFamily.sans, 'Instrument Sans');
  assert.equal(TYPOGRAPHY_TOKENS.fontFamily.mono, 'Spline Sans Mono');
  assert.deepEqual(MOTION_TOKENS.durationMs, {
    stateChange: 120,
    control: 150,
    panel: 220,
    dialog: 300,
  });

  // Tailwind CSS v4 directives and accessibility base rules
  assert.match(css, /@custom-variant dark\b/);
  assert.match(css, /@theme inline\s*\{/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /:focus-visible\s*\{/);
});

test('Tailwind CSS v4 production bundle compiles semantic token utilities', () => {
  const assetsDir = resolve(frontendRoot, 'dist/assets');
  assert.ok(
    existsSync(assetsDir),
    'dist/assets not found — run `npm --prefix frontend run build` before contract verification',
  );
  const cssFiles = readdirSync(assetsDir).filter((file) => file.endsWith('.css'));
  assert.ok(cssFiles.length >= 1, 'Expected at least one compiled CSS bundle in dist/assets');

  const compiledCss = cssFiles
    .map((file) => readFileSync(resolve(assetsDir, file), 'utf8'))
    .join('\n');

  for (const expectedFragment of [
    '--brand-forest-900',
    '--dark-background',
    '--swatch-olive',
    '[data-theme=dark]',
    '.bg-background',
    '.text-foreground',
    '.text-primary',
    '.text-foreground-muted',
    '.font-display',
  ]) {
    assert.ok(
      compiledCss.includes(expectedFragment),
      `Compiled Tailwind CSS bundle should contain "${expectedFragment}"`,
    );
  }
});
