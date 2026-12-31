import { beforeEach, describe, expect, it } from 'vitest';

import { GARMENT_SWATCH_TOKENS } from '../../src/styles/tokens.ts';
import {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  applyThemeMode,
  initializeTheme,
  isThemeMode,
  loadThemePreference,
  persistThemePreference,
  resolveInitialTheme,
  setThemeMode,
  toggleThemeMode,
} from '../../src/utils/theme.ts';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem'> & {
  readonly data: Map<string, string>;
} {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

describe('WearCraft light/dark theme utilities', () => {
  let memoryStorage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
    delete document.documentElement.dataset.theme;
    document.documentElement.classList.remove('dark');
  });

  it('validates supported theme modes strictly', () => {
    expect(isThemeMode('light')).toBe(true);
    expect(isThemeMode('dark')).toBe(true);
    expect(isThemeMode('system')).toBe(false);
    expect(isThemeMode(null)).toBe(false);
    expect(isThemeMode(undefined)).toBe(false);
  });

  it('applies light and dark modes via data-theme attribute and synchronized .dark class', () => {
    applyThemeMode('dark', document.documentElement);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    applyThemeMode('light', document.documentElement);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('persists and toggles theme mode without altering garment swatch values', () => {
    const swatchesBefore = { ...GARMENT_SWATCH_TOKENS };

    const darkResult = setThemeMode('dark', {
      rootElement: document.documentElement,
      storage: memoryStorage,
    });
    expect(darkResult).toEqual({ theme: 'dark', persisted: true });
    expect(memoryStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const lightResult = toggleThemeMode('dark', {
      rootElement: document.documentElement,
      storage: memoryStorage,
    });
    expect(lightResult).toEqual({ theme: 'light', persisted: true });
    expect(memoryStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // App theme switching must never mutate garment swatch hex colors (FR-PREF-001)
    expect(GARMENT_SWATCH_TOKENS).toEqual(swatchesBefore);
  });

  it('prioritizes stored preference over system preference and ignores invalid stored values', () => {
    memoryStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(resolveInitialTheme({ storage: memoryStorage, prefersDark: true })).toBe('light');

    memoryStorage.setItem(THEME_STORAGE_KEY, 'invalid-mode');
    expect(loadThemePreference(memoryStorage)).toBeNull();
    expect(resolveInitialTheme({ storage: memoryStorage, prefersDark: true })).toBe('dark');
    expect(resolveInitialTheme({ storage: memoryStorage, prefersDark: false })).toBe(
      DEFAULT_THEME_MODE,
    );
  });

  it('degrades gracefully when storage access throws or is unavailable', () => {
    const failingStorage = {
      getItem() {
        throw new Error('SecurityError: storage blocked');
      },
      setItem() {
        throw new Error('QuotaExceededError: storage full');
      },
    };

    expect(loadThemePreference(failingStorage)).toBeNull();
    expect(loadThemePreference(null)).toBeNull();
    expect(persistThemePreference('dark', failingStorage)).toBe(false);
    expect(persistThemePreference('dark', null)).toBe(false);

    const result = setThemeMode('dark', {
      rootElement: document.documentElement,
      storage: failingStorage,
    });
    expect(result).toEqual({ theme: 'dark', persisted: false });
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const initialized = initializeTheme({
      rootElement: document.documentElement,
      storage: failingStorage,
      prefersDark: false,
    });
    expect(initialized).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    // Default environment call also stays resilient even if host localStorage is absent/stubbed
    expect(isThemeMode(initializeTheme())).toBe(true);
  });
});
