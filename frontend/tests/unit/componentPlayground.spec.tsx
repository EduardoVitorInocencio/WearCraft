import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/app/App.tsx';
import {
  ComponentPlaygroundPage,
  DEV_PLAYGROUND_BUILD_MARKER,
  PLAYGROUND_ENTRIES,
  validatePlaygroundRegistry,
  type PlaygroundEntry,
} from '../../src/features/devPlayground/index.ts';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';

function renderWithI18n(ui: React.ReactElement, initialLocale: 'en' | 'pt-BR' = 'en') {
  const testI18n = createWearCraftI18nSync({ initialLocale });
  return {
    testI18n,
    ...render(<I18nextProvider i18n={testI18n}>{ui}</I18nextProvider>),
  };
}

describe('Temporary Component Playground (/dev/components)', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = 'en';
    window.history.replaceState({}, '', '/');
  });

  it('keeps the default PLAYGROUND_ENTRIES registry valid with bilingual entries and variants', () => {
    expect(PLAYGROUND_ENTRIES.length).toBeGreaterThanOrEqual(4);
    expect(validatePlaygroundRegistry(PLAYGROUND_ENTRIES)).toEqual({ valid: true, errors: [] });
  });

  it('mounts /dev/components in dev mode and blocks it when isDevBuild is false', async () => {
    const { unmount } = renderWithI18n(<App initialPathname="/dev/components" isDevBuild={true} />);

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'WearCraft Component Playground' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Development Only');
    expect(
      document.querySelector(`[data-playground-marker="${DEV_PLAYGROUND_BUILD_MARKER}"]`),
    ).not.toBeNull();

    unmount();

    // Production builds must never mount `/dev/components` or expose the dev playground link
    renderWithI18n(<App initialPathname="/dev/components" isDevBuild={false} />);
    expect(screen.getByRole('heading', { level: 1, name: 'WearCraft' })).toBeInTheDocument();
    expect(screen.queryByText('Development Only')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Component Playground/i })).not.toBeInTheDocument();
  });

  it('navigates between the dev landing shell and /dev/components', async () => {
    const user = userEvent.setup();
    renderWithI18n(<App initialPathname="/" isDevBuild={true} />);

    const playgroundLink = screen.getByRole('link', { name: /Open Dev Component Playground/i });
    await user.click(playgroundLink);

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'WearCraft Component Playground' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe('/dev/components');

    await user.click(screen.getByRole('button', { name: 'Back to App' }));
    expect(screen.getByRole('heading', { level: 1, name: 'WearCraft' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('switches between Light, Dark, and Compare Light & Dark preview modes while keeping swatches invariant', async () => {
    const user = userEvent.setup();
    renderWithI18n(<ComponentPlaygroundPage initialPreviewMode="light" initialLocale="en" />);

    const themeGroup = screen.getByRole('group', { name: 'Theme preview mode' });
    const lightBtn = within(themeGroup).getByRole('button', { name: 'Light' });
    const darkBtn = within(themeGroup).getByRole('button', { name: 'Dark' });
    const splitBtn = within(themeGroup).getByRole('button', { name: 'Compare Light & Dark' });

    expect(lightBtn).toHaveAttribute('aria-pressed', 'true');

    await user.click(darkBtn);
    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Switch to split mode to inspect both themes side by side
    await user.click(splitBtn);
    expect(splitBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText('Light Theme').length).toBeGreaterThanOrEqual(
      PLAYGROUND_ENTRIES.length,
    );
    expect(screen.getAllByText('Dark Theme').length).toBeGreaterThanOrEqual(
      PLAYGROUND_ENTRIES.length,
    );

    // Theme-independent garment swatch hex values stay identical across Light and Dark surfaces
    const swatchSection = screen
      .getByRole('heading', { level: 2, name: 'Garment Swatch Tokens (Theme-Invariant)' })
      .closest('section');
    expect(swatchSection).not.toBeNull();
    const oliveHexMatches = within(swatchSection!).getAllByText('#586646');
    expect(oliveHexMatches.length).toBe(2);
  });

  it('renders and switches cleanly between en and pt-BR locales via keyboard and pointer', async () => {
    const user = userEvent.setup();
    const { testI18n } = renderWithI18n(
      <ComponentPlaygroundPage initialPreviewMode="light" initialLocale="en" />,
      'en',
    );

    const localeGroup = screen.getByRole('group', { name: 'Interface locale' });
    const ptButton = within(localeGroup).getByRole('button', { name: 'Português (pt-BR)' });

    ptButton.focus();
    await user.keyboard('{Enter}');

    expect(ptButton).toHaveAttribute('aria-pressed', 'true');
    expect(testI18n.language).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Component Playground do WearCraft' }),
    ).toBeInTheDocument();

    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Somente Desenvolvimento');

    const enButton = within(screen.getByRole('group', { name: 'Idioma da interface' })).getByRole(
      'button',
      { name: 'English (en)' },
    );
    await user.click(enButton);
    expect(testI18n.language).toBe('en');
    expect(
      screen.getByRole('heading', { level: 1, name: 'WearCraft Component Playground' }),
    ).toBeInTheDocument();
  });

  it('filters by category and search query and recovers via Clear filters', async () => {
    const user = userEvent.setup();
    renderWithI18n(<ComponentPlaygroundPage initialPreviewMode="light" initialLocale="en" />);

    // Registered UI Primitives (P03-T003 & P04-T001) render when filtered by category
    await user.click(screen.getByRole('button', { name: /UI Primitives \(10\)/i }));
    expect(screen.getByRole('heading', { level: 2, name: 'Button' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'IconButton' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'QuickColorPalette & ColorPicker' }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'PanelContainer' })).toBeInTheDocument();
    expect(screen.getByText('frontend/src/components/ui/PanelContainer.tsx')).toBeInTheDocument();

    // Registered WearCraft domain components (P04-T002) render with source paths
    await user.click(screen.getByRole('button', { name: /WearCraft Components \(5\)/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'ExportConfiguration' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('frontend/src/components/shared/ExportConfiguration.tsx'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'StaticGarmentPlaceholder' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^All \(/ }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Semantic Color Tokens' }),
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Filter registered components');
    await user.type(searchInput, 'Typography');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Typography & Editorial Scale' }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { level: 2, name: 'Semantic Color Tokens' }),
    ).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'non-existent-component-xyz');
    expect(
      screen.getByRole('heading', { level: 2, name: 'No matching entries' }),
    ).toBeInTheDocument();
  });

  it('shows empty category guidance when no entries are registered', () => {
    renderWithI18n(
      <ComponentPlaygroundPage entries={[]} initialPreviewMode="light" initialLocale="en" />,
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'No components registered in this category yet',
      }),
    ).toBeInTheDocument();
  });

  it('shows each grouped component source and finds it by component name', async () => {
    const user = userEvent.setup();
    renderWithI18n(<ComponentPlaygroundPage initialPreviewMode="light" initialLocale="en" />);
    const gallerySection = screen
      .getByRole('heading', { level: 2, name: 'SavedDesignCard & Design Dialogs' })
      .closest('section');
    expect(gallerySection).not.toBeNull();
    const sourceList = within(gallerySection!).getByRole('list', {
      name: 'Registered component sources',
    });
    expect(within(sourceList).getAllByRole('listitem')).toHaveLength(4);
    expect(within(sourceList).getByText('DeleteDesignDialog')).toBeInTheDocument();
    expect(
      within(sourceList).getAllByText('frontend/src/components/shared/DesignDialogs.tsx'),
    ).toHaveLength(3);

    const searchInput = screen.getByLabelText('Filter registered components');
    await user.type(searchInput, 'TooltipProvider');
    expect(
      screen.getByRole('heading', { level: 2, name: 'PopoverPanel & Tooltip' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'SavedDesignCard & Design Dialogs' }),
    ).not.toBeInTheDocument();
  });

  it('isolates failing variant renders inside PlaygroundPreviewBoundary without crashing sibling entries', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const BrokenChild = (): React.ReactElement => {
      throw new Error('Simulated broken component variant');
    };

    const customEntries: readonly PlaygroundEntry[] = [
      {
        id: 'broken-demo',
        name: 'Broken Demo',
        category: 'primitives',
        status: 'available',
        taskRef: 'P03-T002',
        description: { en: 'Failing variant demo', 'pt-BR': 'Demo com erro' },
        variants: [
          {
            id: 'broken-variant',
            label: { en: 'Broken', 'pt-BR': 'Quebrado' },
            render: () => <BrokenChild />,
          },
        ],
      },
      {
        id: 'healthy-demo',
        name: 'Healthy Demo',
        category: 'primitives',
        status: 'available',
        taskRef: 'P03-T002',
        description: { en: 'Healthy variant demo', 'pt-BR': 'Demo saudável' },
        variants: [
          {
            id: 'healthy-variant',
            label: { en: 'Healthy', 'pt-BR': 'Saudável' },
            render: () => <span>Healthy preview rendered</span>,
          },
        ],
      },
    ];

    try {
      renderWithI18n(
        <ComponentPlaygroundPage
          entries={customEntries}
          initialPreviewMode="light"
          initialLocale="en"
        />,
      );

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent('Variant preview failed to render');
      expect(alert).toHaveTextContent('Simulated broken component variant');
      expect(screen.getByText('Healthy preview rendered')).toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
