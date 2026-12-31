/**
 * WearCraft light/dark application theme utilities (FR-PREF-001).
 * Controls UI theme via the root `data-theme` attribute and synchronized `.dark` class.
 * Garment swatch tokens (`--swatch-*`) and garment design colors remain invariant across themes.
 */

export const THEME_MODES = ['light', 'dark'] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

export const THEME_STORAGE_KEY = 'wearcraft.theme';

export const DEFAULT_THEME_MODE: ThemeMode = 'light';

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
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

function detectSystemPrefersDark(): boolean {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  } catch {
    return false;
  }
  return false;
}

export function loadThemePreference(storage?: Pick<Storage, 'getItem'> | null): ThemeMode | null {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return null;
  }

  try {
    const raw = targetStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function persistThemePreference(
  theme: ThemeMode,
  storage?: Pick<Storage, 'setItem'> | null,
): boolean {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return false;
  }

  try {
    targetStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

export function resolveInitialTheme(options?: {
  storage?: Pick<Storage, 'getItem'> | null;
  prefersDark?: boolean;
}): ThemeMode {
  const stored = loadThemePreference(options?.storage);
  if (stored) {
    return stored;
  }

  const prefersDark =
    options?.prefersDark !== undefined ? options.prefersDark : detectSystemPrefersDark();

  return prefersDark ? 'dark' : DEFAULT_THEME_MODE;
}

export function applyThemeMode(theme: ThemeMode, rootElement?: HTMLElement | null): ThemeMode {
  const targetRoot = rootElement === undefined ? getDefaultRootElement() : rootElement;
  if (targetRoot) {
    targetRoot.dataset.theme = theme;
    targetRoot.classList.toggle('dark', theme === 'dark');
  }
  return theme;
}

export function setThemeMode(
  theme: ThemeMode,
  options?: {
    rootElement?: HTMLElement | null;
    storage?: Pick<Storage, 'setItem'> | null;
  },
): { theme: ThemeMode; persisted: boolean } {
  const applied = applyThemeMode(theme, options?.rootElement);
  const persisted = persistThemePreference(applied, options?.storage);
  return { theme: applied, persisted };
}

export function toggleThemeMode(
  currentTheme: ThemeMode,
  options?: {
    rootElement?: HTMLElement | null;
    storage?: Pick<Storage, 'setItem'> | null;
  },
): { theme: ThemeMode; persisted: boolean } {
  const nextTheme: ThemeMode = currentTheme === 'dark' ? 'light' : 'dark';
  return setThemeMode(nextTheme, options);
}

export function initializeTheme(options?: {
  rootElement?: HTMLElement | null;
  storage?: Pick<Storage, 'getItem'> | null;
  prefersDark?: boolean;
}): ThemeMode {
  const resolved = resolveInitialTheme({
    storage: options?.storage,
    prefersDark: options?.prefersDark,
  });
  return applyThemeMode(resolved, options?.rootElement);
}
