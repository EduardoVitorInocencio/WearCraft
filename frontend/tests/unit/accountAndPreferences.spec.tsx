import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { App } from '../../src/app/App.tsx';
import { resolveAppRoute } from '../../src/app/routes.ts';
import { createWearCraftI18nSync, LOCALE_STORAGE_KEY } from '../../src/i18n/index.ts';
import { usePreferencesStore } from '../../src/store/index.ts';
import { applyThemeMode, THEME_STORAGE_KEY } from '../../src/utils/theme.ts';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function renderAppAt(pathname: string, locale: 'en' | 'pt-BR' = 'en') {
  const i18n = createWearCraftI18nSync({ initialLocale: locale });
  return {
    i18n,
    ...render(
      <I18nextProvider i18n={i18n}>
        <App initialPathname={pathname} isDevBuild={true} />
      </I18nextProvider>,
    ),
  };
}

describe('P05-T004 mock account and preferences surfaces', () => {
  const originalStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: createMemoryStorage(),
    });
  });

  afterEach(() => {
    if (originalStorageDescriptor) {
      Object.defineProperty(window, 'localStorage', originalStorageDescriptor);
    }
    applyThemeMode('light');
    document.documentElement.lang = 'en';
    window.history.replaceState({}, '', '/');
    act(() => {
      usePreferencesStore.getState().reset();
    });
  });

  it('resolves /preferences route and navigates back to studio', async () => {
    const user = userEvent.setup();
    expect(resolveAppRoute('/preferences', true)).toBe('preferences');
    renderAppAt('/preferences');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Profile & Preferences' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to studio' }));
    expect(window.location.pathname).toBe('/studio');
  });

  it('renders clearly labeled simulated login/logout flow with email validation', async () => {
    const user = userEvent.setup();
    renderAppAt('/preferences');

    expect(screen.getByText('Simulated session')).toBeInTheDocument();
    expect(screen.getByText(/Frontend mock authentication only/i)).toBeInTheDocument();

    const emailInput = screen.getByLabelText('Email address');
    await user.clear(emailInput);
    await user.type(emailInput, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Sign in (simulated)' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
    expect(usePreferencesStore.getState().mockSession.signedIn).toBe(false);

    await user.clear(emailInput);
    await user.type(emailInput, 'designer@wearcraft.local');
    await user.click(screen.getByRole('button', { name: 'Sign in (simulated)' }));
    expect(usePreferencesStore.getState().mockSession.signedIn).toBe(true);
    expect(usePreferencesStore.getState().mockSession.isSimulated).toBe(true);
    expect(screen.getByText('designer@wearcraft.local')).toBeInTheDocument();
    expect(screen.getByText('Simulated session')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(usePreferencesStore.getState().mockSession.signedIn).toBe(false);
    expect(screen.getByRole('button', { name: 'Sign in (simulated)' })).toBeInTheDocument();
  });

  it('persists light/dark theme without altering garment scene state', async () => {
    const user = userEvent.setup();
    renderAppAt('/studio');

    const sceneBefore = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(sceneBefore).toBeInTheDocument();
    const viewBefore = sceneBefore?.getAttribute('data-camera-view');
    const lightingBefore = sceneBefore?.getAttribute('data-lighting-preset');

    await user.click(screen.getByRole('button', { name: 'Preferences' }));
    await user.click(screen.getByRole('button', { name: 'Dark' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    const sceneAfter = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(sceneAfter?.getAttribute('data-camera-view')).toBe(viewBefore);
    expect(sceneAfter?.getAttribute('data-lighting-preset')).toBe(lightingBefore);

    await user.click(screen.getByRole('button', { name: 'Light' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('persists locale selection and falls back to English for missing keys', async () => {
    const user = userEvent.setup();
    const { i18n } = renderAppAt('/preferences', 'en');

    await user.click(screen.getByRole('button', { name: 'Português (BR)' }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Perfil e Preferências' }),
      ).toBeInTheDocument();
    });
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('pt-BR');
    expect(screen.getByText('Sessão simulada')).toBeInTheDocument();

    // Missing key in pt-BR falls back to English cleanly
    i18n.addResource('en', 'account', 'fallbackProbe', 'English fallback text');
    expect(i18n.t('account:fallbackProbe')).toBe('English fallback text');
  });
});
