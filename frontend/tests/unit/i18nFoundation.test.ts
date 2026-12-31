import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_I18N_NAMESPACE,
  FALLBACK_LOCALE,
  I18N_NAMESPACES,
  SUPPORTED_LOCALES,
  checkLocaleParity,
  collectLocaleLeafKeys,
  createWearCraftI18nSync,
  normalizeLocale,
  type MissingTranslationEvent,
} from '../../src/i18n/index.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const localesRoot = resolve(currentDir, '../../src/i18n/locales');
const repoRoot = resolve(currentDir, '../../..');

test('all en and pt-BR namespace JSON files exist and maintain strict key parity', () => {
  for (const ns of I18N_NAMESPACES) {
    const enPath = resolve(localesRoot, 'en', `${ns}.json`);
    const ptPath = resolve(localesRoot, 'pt-BR', `${ns}.json`);

    assert.ok(existsSync(enPath), `Missing English locale file: en/${ns}.json`);
    assert.ok(existsSync(ptPath), `Missing Portuguese locale file: pt-BR/${ns}.json`);

    const enData = JSON.parse(readFileSync(enPath, 'utf8')) as Record<string, unknown>;
    const ptData = JSON.parse(readFileSync(ptPath, 'utf8')) as Record<string, unknown>;

    const report = checkLocaleParity(enData, ptData);
    assert.equal(
      report.valid,
      true,
      `Locale parity failed for namespace "${ns}": ${JSON.stringify(report)}`,
    );

    if (ns === 'common') {
      const enKeys = collectLocaleLeafKeys(enData);
      for (const requiredKey of [
        'app.name',
        'app.tagline',
        'app.bootstrapSummary',
        'actions.save',
        'actions.cancel',
        'actions.confirm',
        'preferences.theme.light',
        'preferences.theme.dark',
        'dialog.closeLabel',
        'colorPicker.inputLabel',
        'colorPicker.errors.EMPTY',
        'colorPicker.errors.INVALID_FORMAT',
        'colorPicker.errors.OUT_OF_RANGE',
      ]) {
        assert.ok(enKeys.has(requiredKey), `common.json missing required key: ${requiredKey}`);
      }
    }
  }

  // Ensure supported locales remain strictly en and pt-BR
  assert.deepEqual([...SUPPORTED_LOCALES], ['en', 'pt-BR']);
});

test('checkLocaleParity detects missing keys, orphan keys, and empty values', () => {
  const report = checkLocaleParity(
    { app: { title: 'WearCraft', emptyRef: '   ' }, actions: { save: 'Save' } },
    { app: { title: 'WearCraft', emptyRef: 'OK', orphan: 'Extra' } },
  );

  assert.equal(report.valid, false);
  assert.deepEqual(report.missingInTarget, ['actions.save']);
  assert.deepEqual(report.extraInTarget, ['app.orphan']);
  assert.deepEqual(report.emptyValues, ['en:app.emptyRef']);
});

test('normalizeLocale maps Portuguese variants to pt-BR and defaults others to en', () => {
  assert.equal(normalizeLocale('pt-BR'), 'pt-BR');
  assert.equal(normalizeLocale('pt-br'), 'pt-BR');
  assert.equal(normalizeLocale('pt'), 'pt-BR');
  assert.equal(normalizeLocale('pt-PT'), 'pt-BR');
  assert.equal(normalizeLocale('en'), 'en');
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('fr-FR'), 'en');
  assert.equal(normalizeLocale(undefined), FALLBACK_LOCALE);
});

test('i18next initializes with pt-BR and en locales and switches languages cleanly', async () => {
  const missingEvents: MissingTranslationEvent[] = [];
  const instance = createWearCraftI18nSync({
    initialLocale: 'en',
    onMissingTranslation: (event) => missingEvents.push(event),
  });

  assert.equal(instance.language, 'en');
  assert.equal(instance.t('actions.save'), 'Save');
  assert.equal(instance.t('app.tagline'), 'Imagine. Design. Wear.');

  await instance.changeLanguage('pt-BR');
  assert.equal(instance.language, 'pt-BR');
  assert.equal(instance.t('actions.save'), 'Salvar');
  assert.equal(instance.t('app.tagline'), 'Imagine. Crie. Vista.');
  assert.equal(missingEvents.length, 0);
});

test('missing translation in pt-BR falls back to English and logs the missing key', () => {
  const missingEvents: MissingTranslationEvent[] = [];
  const instance = createWearCraftI18nSync({
    initialLocale: 'pt-BR',
    resources: {
      en: {
        common: { exportZip: 'Export ZIP' },
      },
      'pt-BR': {
        common: {},
      },
    },
    onMissingTranslation: (event) => missingEvents.push(event),
  });

  const translated = instance.t('exportZip');
  assert.equal(translated, 'Export ZIP');
  assert.equal(missingEvents.length, 1);
  assert.deepEqual(missingEvents[0], {
    locale: 'pt-BR',
    namespace: DEFAULT_I18N_NAMESPACE,
    key: 'exportZip',
    fellBackToEnglish: true,
  });
});

test('missing translation in both locales logs cleanly without throwing', () => {
  const missingEvents: MissingTranslationEvent[] = [];
  const instance = createWearCraftI18nSync({
    initialLocale: 'pt-BR',
    resources: {
      en: { common: {} },
      'pt-BR': { common: {} },
    },
    onMissingTranslation: (event) => missingEvents.push(event),
  });

  const translated = instance.t('nonexistentKey');
  assert.equal(translated, 'nonexistentKey');
  assert.ok(missingEvents.length >= 1);
  assert.equal(missingEvents[0]!.key, 'nonexistentKey');
  assert.equal(missingEvents[0]!.fellBackToEnglish, false);
});

test('docs/guides/COMPONENT_LIBRARY.md documents all shared controls and canonical Figma contracts', () => {
  const docPath = resolve(repoRoot, 'docs/guides/COMPONENT_LIBRARY.md');
  assert.ok(existsSync(docPath), 'Missing docs/guides/COMPONENT_LIBRARY.md');
  const content = readFileSync(docPath, 'utf8');

  for (const requiredRef of [
    'Button',
    'IconButton',
    'QuickColorPalette',
    'ColorPicker',
    'ModalDialog',
    'ConfirmDialog',
    'ActionDropdown',
    'TextField',
    'RangeSlider',
    'ToggleSwitch',
    'Studio Header',
    '26:22323',
    'Unsaved Changes Dialog',
    '26:15995',
    'Studio Rename Dialog',
    '26:16021',
    'ContextualInspector',
    '18:9023',
    'AIAssistantDrawer',
    '18:9219',
    'SavedDesignCard',
    'ExportConfiguration',
    '08 — Prototype Archive',
    '/dev/components',
  ]) {
    assert.ok(
      content.includes(requiredRef),
      `COMPONENT_LIBRARY.md should document "${requiredRef}"`,
    );
  }
});
