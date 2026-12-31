import type { i18n as I18nInstance } from 'i18next';
import { create } from 'zustand';

import { applyLocale, resolveInitialLocale, type SupportedLocale } from '../i18n/index.ts';
import { resolveInitialTheme, setThemeMode, type ThemeMode } from '../utils/theme.ts';

export interface MockAccountSession {
  readonly signedIn: boolean;
  /** Always true in the P05 frontend mock phase; real auth arrives in P11 (ADR-012). */
  readonly isSimulated: true;
  readonly displayName: string;
  readonly email: string;
}

export interface PreferencesState {
  readonly theme: ThemeMode;
  readonly locale: SupportedLocale;
  readonly mockSession: MockAccountSession;
}

export interface PreferencesActions {
  readonly setTheme: (theme: ThemeMode) => void;
  readonly setLocale: (locale: SupportedLocale, i18nInstance: I18nInstance) => void;
  readonly signInMock: (input: { readonly displayName: string; readonly email: string }) => boolean;
  readonly signOutMock: () => void;
  readonly reset: () => void;
}

export type PreferencesStore = PreferencesState & PreferencesActions;

const DEFAULT_MOCK_USER = {
  displayName: 'Marina Vasconcelos',
  email: 'marina@wearcraft.local',
} as const;

/**
 * Zustand store for application preferences (theme/locale) and clearly labeled
 * frontend-only simulated authentication (P05-T004, ADR-004, ADR-012, ADR-016).
 */
export const usePreferencesStore = create<PreferencesStore>()((set, _get, store) => ({
  theme: resolveInitialTheme(),
  locale: resolveInitialLocale(),
  mockSession: {
    signedIn: false,
    isSimulated: true,
    displayName: DEFAULT_MOCK_USER.displayName,
    email: DEFAULT_MOCK_USER.email,
  },

  setTheme: (theme) => {
    const result = setThemeMode(theme);
    set({ theme: result.theme });
  },

  setLocale: (locale, i18nInstance) => {
    const result = applyLocale(locale, i18nInstance);
    set({ locale: result.locale });
  },

  signInMock: ({ displayName, email }) => {
    const trimmedEmail = email.trim();
    const trimmedName = displayName.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      return false;
    }
    set({
      mockSession: {
        signedIn: true,
        isSimulated: true,
        displayName: trimmedName || DEFAULT_MOCK_USER.displayName,
        email: trimmedEmail,
      },
    });
    return true;
  },

  signOutMock: () =>
    set((state) => ({
      mockSession: {
        ...state.mockSession,
        signedIn: false,
        isSimulated: true,
      },
    })),

  reset: () => {
    set(store.getInitialState());
  },
}));
