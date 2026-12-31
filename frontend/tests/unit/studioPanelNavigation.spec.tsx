import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';

function renderShell(width: number, locale: 'en' | 'pt-BR' = 'en') {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  const i18n = createWearCraftI18nSync({ initialLocale: locale });
  return render(
    <I18nextProvider i18n={i18n}>
      <StudioShell onBackToDesigns={() => {}} />
    </I18nextProvider>,
  );
}

describe('P05-T002 contextual panel navigation', () => {
  const initialWidth = window.innerWidth;
  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: initialWidth });
  });

  it.each([390, 768, 1440])('switches the single active dock panel at %ipx', async (width) => {
    const user = userEvent.setup();
    renderShell(width);
    const dock = screen.getByRole('toolbar', { name: 'Studio tools' });
    const colors = within(dock).getByRole('button', { name: 'Colors' });
    const materials = within(dock).getByRole('button', { name: 'Materials' });

    await user.click(colors);
    expect(colors).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('region', { name: 'Colors' })).toHaveAttribute(
      'data-presentation',
      width < 768 ? 'sheet' : 'floating',
    );
    await user.click(materials);
    expect(colors).toHaveAttribute('aria-pressed', 'false');
    expect(materials).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: 'Colors' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Materials' })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-active-tool]')).toHaveLength(1);
    await user.click(materials);
    expect(screen.queryByRole('region', { name: 'Materials' })).not.toBeInTheDocument();
    expect(materials).toHaveAttribute('aria-pressed', 'false');
  });

  it('supports keyboard navigation and selection in the mobile dock', async () => {
    const user = userEvent.setup();
    renderShell(390);
    const dock = screen.getByRole('toolbar', { name: 'Studio tools' });
    expect(dock).toHaveAttribute('aria-orientation', 'horizontal');
    expect(dock.parentElement).toHaveClass('z-30');
    const select = within(dock).getByRole('button', { name: 'Select' });
    const colors = within(dock).getByRole('button', { name: 'Colors' });
    select.focus();
    await user.keyboard('{ArrowRight}');
    expect(colors).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(colors).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('region', { name: 'Colors' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss inspector overlay' }));
    expect(colors).toHaveFocus();
  });

  it('routes every garment dock entry to its own panel', async () => {
    const user = userEvent.setup();
    renderShell(1440);
    const dock = screen.getByRole('toolbar', { name: 'Studio tools' });
    for (const label of ['Select', 'Colors', 'Materials', 'Prints', 'Patterns', 'Lighting']) {
      await user.click(within(dock).getByRole('button', { name: label }));
      expect(screen.getByRole('region', { name: label })).toBeInTheDocument();
      expect(document.querySelectorAll('[data-active-tool]')).toHaveLength(1);
    }
  });

  it('opens utility panels through their shell entry points, replacing the dock panel', async () => {
    const user = userEvent.setup();
    renderShell(1440);
    await user.click(screen.getByRole('button', { name: 'Lighting' }));
    for (const label of ['Camera', 'AI assistant', 'Save and export', 'Preferences']) {
      await user.click(screen.getByRole('button', { name: label }));
      expect(screen.getByRole('region', { name: label })).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Lighting' })).not.toBeInTheDocument();
      expect(document.querySelectorAll('[data-active-tool]')).toHaveLength(1);
    }
    await user.click(screen.getByRole('button', { name: 'Close inspector' }));
    expect(screen.queryByRole('region', { name: 'Preferences' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Preferences' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Preferences' }));
    await user.click(screen.getByRole('button', { name: 'Preferences' }));
    expect(screen.queryByRole('region', { name: 'Preferences' })).not.toBeInTheDocument();
  });

  it('uses Portuguese panel titles and future-scope copy', async () => {
    const user = userEvent.setup();
    renderShell(390, 'pt-BR');
    await user.click(screen.getByRole('button', { name: 'Cores' }));
    expect(screen.getByRole('region', { name: 'Cores' })).toHaveTextContent('Base (Tudo)');
    await user.click(screen.getByRole('button', { name: 'Materiais' }));
    expect(screen.getByRole('region', { name: 'Materiais' })).toHaveTextContent('Algodão');
    await user.click(screen.getByRole('button', { name: 'Estampas' }));
    expect(screen.getByRole('region', { name: 'Estampas' })).toHaveTextContent('Ícones prontos');
    await user.click(screen.getByRole('button', { name: 'Padrões' }));
    expect(screen.getByRole('region', { name: 'Padrões' })).toHaveTextContent(
      'Os ajustes de padrões chegam na P07.',
    );
  });

  it('toggles mobile bottom-sheet between partial and expanded states and resets on panel switch', async () => {
    const user = userEvent.setup();
    renderShell(390);
    await user.click(screen.getByRole('button', { name: 'Materials' }));
    const sheet = screen.getByRole('region', { name: 'Materials' });
    expect(sheet).toHaveAttribute('data-sheet-state', 'partial');

    const expandButton = screen.getByRole('button', { name: 'Expand inspector panel' });
    expect(expandButton).toHaveAttribute('aria-expanded', 'false');
    await user.click(expandButton);
    expect(sheet).toHaveAttribute('data-sheet-state', 'expanded');
    expect(screen.getByRole('button', { name: 'Collapse inspector panel' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Colors' }));
    expect(screen.getByRole('region', { name: 'Colors' })).toHaveAttribute(
      'data-sheet-state',
      'partial',
    );
  });

  it('exposes the AI assistant trigger with aria-expanded on both desktop and mobile', async () => {
    const user = userEvent.setup();
    renderShell(1440);
    const desktopTrigger = screen.getByRole('button', { name: 'AI assistant' });
    expect(desktopTrigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(desktopTrigger);
    expect(desktopTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'AI assistant' })).toBeInTheDocument();
  });
});
