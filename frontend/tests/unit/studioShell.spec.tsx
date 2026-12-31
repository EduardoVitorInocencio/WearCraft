import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { App } from '../../src/app/App.tsx';
import { resolveAppRoute } from '../../src/app/routes.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';

function renderApp(pathname: string, locale: 'en' | 'pt-BR' = 'en') {
  const i18n = createWearCraftI18nSync({ initialLocale: locale });
  return render(
    <I18nextProvider i18n={i18n}>
      <App initialPathname={pathname} isDevBuild={true} />
    </I18nextProvider>,
  );
}

describe('P05-T001 studio routing and shell', () => {
  const initialWidth = window.innerWidth;

  beforeEach(() => {
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: initialWidth });
    window.history.replaceState({}, '', '/');
  });

  it('resolves studio, designs, unknown and development-only routes', () => {
    expect(resolveAppRoute('/studio/', true)).toBe('studio');
    expect(resolveAppRoute('/designs', true)).toBe('designs');
    expect(resolveAppRoute('/missing', true)).toBe('not-found');
    expect(resolveAppRoute('/dev/components', true)).toBe('playground');
    expect(resolveAppRoute('/dev/components', false)).toBe('home');
  });

  it('navigates between home, studio, and the gallery placeholder', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('link', { name: 'Open studio' }));
    expect(window.location.pathname).toBe('/studio');
    expect(screen.getByRole('heading', { level: 1, name: 'T-shirt studio' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'My designs' })[0]);
    expect(window.location.pathname).toBe('/designs');
    expect(screen.getByRole('heading', { level: 1, name: 'My designs' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(window.location.pathname).toBe('/');
  });

  it.each([390, 768, 1440])('keeps the viewport and controls mounted at %ipx', async (width) => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
    const user = userEvent.setup();
    renderApp('/studio');
    const viewport = screen.getByRole('region', { name: 'Garment viewport' });
    expect(within(viewport).getByRole('img', { name: 'T-shirt Front view' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Studio tools' })).toHaveAttribute(
      'aria-orientation',
      width < 768 ? 'horizontal' : 'vertical',
    );
    expect(screen.getAllByRole('button', { name: 'My designs' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Rotate left' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
    await user.click(screen.getByRole('tab', { name: 'Back' }));
    expect(within(viewport).getByRole('img', { name: 'T-shirt Back view' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset view' }));
    expect(within(viewport).getByRole('img', { name: 'T-shirt Front view' })).toBeInTheDocument();
  });

  it('opens a dismissible mobile sheet and updates its presentation after resize', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    const user = userEvent.setup();
    renderApp('/studio');
    await user.click(screen.getByRole('button', { name: 'Inspector' }));
    expect(screen.getByRole('region', { name: 'Inspector' })).toHaveAttribute(
      'data-presentation',
      'sheet',
    );
    await user.click(screen.getByRole('button', { name: 'Dismiss inspector overlay' }));
    expect(screen.queryByRole('region', { name: 'Inspector' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Inspector' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Inspector' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Inspector' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Inspector' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Inspector' }));
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    window.dispatchEvent(new Event('resize'));
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Inspector' })).toHaveAttribute(
        'data-presentation',
        'floating',
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Close inspector' }));
    expect(screen.queryByRole('region', { name: 'Inspector' })).not.toBeInTheDocument();
  });

  it('renders Portuguese navigation and a temporary garment label', () => {
    renderApp('/studio', 'pt-BR');
    expect(screen.getByRole('heading', { name: 'Estúdio da camiseta' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Camiseta vista de Frente' })).toBeInTheDocument();
    expect(screen.getByText('Prévia temporária')).toBeInTheDocument();
  });
});
