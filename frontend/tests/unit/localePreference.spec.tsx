import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it } from 'vitest';

import { App } from '../../src/app/App.tsx';
import {
  LOCALE_STORAGE_KEY,
  applyLocale,
  createWearCraftI18nSync,
  getColorPickerLabels,
  initializeLocale,
  loadLocalePreference,
  persistLocalePreference,
  resolveInitialLocale,
} from '../../src/i18n/index.ts';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const data = new Map<string, string>();
  return {
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

describe('Locale preference persistence and bilingual rendering (P03-T004)', () => {
  beforeEach(() => {
    document.documentElement.lang = 'en';
  });

  it('resolves stored preference before browser language and ignores invalid values', () => {
    const storage = createMemoryStorage();
    expect(resolveInitialLocale({ storage, browserLanguage: 'pt-BR' })).toBe('pt-BR');
    expect(resolveInitialLocale({ storage, browserLanguage: 'fr-FR' })).toBe('en');

    storage.setItem(LOCALE_STORAGE_KEY, 'en');
    expect(resolveInitialLocale({ storage, browserLanguage: 'pt-BR' })).toBe('en');

    storage.setItem(LOCALE_STORAGE_KEY, 'invalid-locale');
    expect(loadLocalePreference(storage)).toBeNull();
    expect(resolveInitialLocale({ storage, browserLanguage: 'pt-PT' })).toBe('pt-BR');
  });

  it('applies locale to i18next, DOM lang attribute, and storage while surviving storage failures', () => {
    const storage = createMemoryStorage();
    const instance = createWearCraftI18nSync({ initialLocale: 'en' });

    const applied = applyLocale('pt-BR', instance, {
      rootElement: document.documentElement,
      storage,
    });
    expect(applied).toEqual({ locale: 'pt-BR', persisted: true });
    expect(instance.language).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe('pt-BR');

    const failingStorage = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };

    expect(persistLocalePreference('en', failingStorage)).toBe(false);
    const degraded = applyLocale('en', instance, {
      rootElement: document.documentElement,
      storage: failingStorage,
    });
    expect(degraded).toEqual({ locale: 'en', persisted: false });
    expect(instance.language).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    expect(
      initializeLocale(instance, {
        rootElement: document.documentElement,
        storage: failingStorage,
        browserLanguage: 'pt-BR',
      }),
    ).toBe('pt-BR');
  });

  it('renders bootstrap App shell and ColorPicker labels in both en and pt-BR from common.json', () => {
    const enI18n = createWearCraftI18nSync({ initialLocale: 'en' });
    const enLabels = getColorPickerLabels(enI18n.getFixedT('en', 'common'));
    expect(enLabels.inputLabel).toBe('HEX or RGB color');
    expect(enLabels.errors.OUT_OF_RANGE).toContain('0 and 255');

    const { unmount } = render(
      <I18nextProvider i18n={enI18n}>
        <App initialPathname="/" isDevBuild={false} />
      </I18nextProvider>,
    );
    expect(screen.getByText('Imagine. Design. Wear.')).toBeInTheDocument();
    unmount();

    const ptI18n = createWearCraftI18nSync({ initialLocale: 'pt-BR' });
    const ptLabels = getColorPickerLabels(ptI18n.getFixedT('pt-BR', 'common'));
    expect(ptLabels.inputLabel).toBe('Cor HEX ou RGB');
    expect(ptLabels.errors.OUT_OF_RANGE).toContain('0 e 255');

    render(
      <I18nextProvider i18n={ptI18n}>
        <App initialPathname="/" isDevBuild={false} />
      </I18nextProvider>,
    );
    expect(screen.getByText('Imagine. Crie. Vista.')).toBeInTheDocument();
  });
});
