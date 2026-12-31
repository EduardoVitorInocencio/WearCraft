import type { i18n as I18nInstance } from 'i18next';

import {
  FALLBACK_LOCALE,
  SUPPORTED_LOCALES,
  normalizeLocale,
  type SupportedLocale,
} from './config.ts';

export const LOCALE_STORAGE_KEY = 'wearcraft.locale';

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && 'localStorage' in window) {
      const candidate = window.localStorage;
      if (
        candidate &&
        typeof candidate.getItem === 'function' &&
        typeof candidate.setItem === 'function'
      ) {
        return candidate;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function getDefaultRootElement(): HTMLElement | null {
  if (typeof document !== 'undefined') {
    return document.documentElement;
  }
  return null;
}

function detectBrowserLanguage(): string | undefined {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
      return navigator.language;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function loadLocalePreference(
  storage?: Pick<Storage, 'getItem'> | null,
): SupportedLocale | null {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return null;
  }

  try {
    const raw = targetStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function persistLocalePreference(
  locale: SupportedLocale,
  storage?: Pick<Storage, 'setItem'> | null,
): boolean {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return false;
  }

  try {
    targetStorage.setItem(LOCALE_STORAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}

export function resolveInitialLocale(options?: {
  storage?: Pick<Storage, 'getItem'> | null;
  browserLanguage?: string | null;
}): SupportedLocale {
  const stored = loadLocalePreference(options?.storage);
  if (stored) {
    return stored;
  }

  const candidate =
    options?.browserLanguage !== undefined ? options.browserLanguage : detectBrowserLanguage();

  return candidate ? normalizeLocale(candidate) : FALLBACK_LOCALE;
}

export function applyLocale(
  locale: SupportedLocale,
  i18nInstance: I18nInstance,
  options?: {
    rootElement?: HTMLElement | null;
    storage?: Pick<Storage, 'setItem'> | null;
    persist?: boolean;
  },
): { readonly locale: SupportedLocale; readonly persisted: boolean } {
  const normalized = normalizeLocale(locale);
  if (i18nInstance.language !== normalized) {
    void i18nInstance.changeLanguage(normalized);
  }

  const root = options?.rootElement === undefined ? getDefaultRootElement() : options.rootElement;
  if (root) {
    root.lang = normalized;
  }

  const shouldPersist = options?.persist ?? true;
  const persisted = shouldPersist ? persistLocalePreference(normalized, options?.storage) : false;

  return { locale: normalized, persisted };
}

export function initializeLocale(
  i18nInstance: I18nInstance,
  options?: {
    rootElement?: HTMLElement | null;
    storage?: Pick<Storage, 'getItem'> | null;
    browserLanguage?: string | null;
  },
): SupportedLocale {
  const resolved = resolveInitialLocale({
    storage: options?.storage,
    browserLanguage: options?.browserLanguage,
  });
  return applyLocale(resolved, i18nInstance, {
    rootElement: options?.rootElement,
    persist: false,
  }).locale;
}
