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
  createWearCraftI18nSync,
  normalizeLocale,
  type MissingTranslationEvent,
} from '../../src/i18n/index.ts';

const currentDir = dirname(fileURLToPath(import.meta.url));
const localesRoot = resolve(currentDir, '../../src/i18n/locales');

test('empty locale JSON files exist for all namespaces in en and pt-BR', () => {
  for (const locale of SUPPORTED_LOCALES) {
    for (const ns of I18N_NAMESPACES) {
      const filePath = resolve(localesRoot, locale, `${ns}.json`);
      assert.ok(existsSync(filePath), `Missing locale file: ${locale}/${ns}.json`);
      const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Record<string, unknown>;
      assert.deepEqual(parsed, {}, `P02-T002 locale file ${locale}/${ns}.json must start empty`);
    }
  }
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
    resources: {
      en: {
        common: { save: 'Save' },
        studio: { title: 'Studio' },
      },
      'pt-BR': {
        common: { save: 'Salvar' },
        studio: { title: 'Estúdio' },
      },
    },
    onMissingTranslation: (event) => missingEvents.push(event),
  });

  assert.equal(instance.language, 'en');
  assert.equal(instance.t('save'), 'Save');
  assert.equal(instance.t('title', { ns: 'studio' }), 'Studio');

  await instance.changeLanguage('pt-BR');
  assert.equal(instance.language, 'pt-BR');
  assert.equal(instance.t('save'), 'Salvar');
  assert.equal(instance.t('title', { ns: 'studio' }), 'Estúdio');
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
