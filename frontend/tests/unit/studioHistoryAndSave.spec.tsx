import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StudioShell } from '../../src/components/layout/StudioShell.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function renderStudio(width: number, onBackToDesigns = vi.fn(), locale: 'en' | 'pt-BR' = 'en') {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  const i18n = createWearCraftI18nSync({ initialLocale: locale });
  return {
    onBackToDesigns,
    ...render(
      <I18nextProvider i18n={i18n}>
        <StudioShell onBackToDesigns={onBackToDesigns} />
      </I18nextProvider>,
    ),
  };
}

describe('P05-T003 editor history, save controls, and unsaved dialog', () => {
  const initialWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: initialWidth });
    act(() => {
      useStudioSessionStore.getState().reset();
    });
  });

  it.each([390, 1440])('renders disabled undo/redo and clean save state at %ipx', (width) => {
    renderStudio(width);
    expect(screen.getByRole('group', { name: 'History controls' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
    const saveButton = screen.getByRole('button', { name: 'Save' });
    expect(saveButton).toBeDisabled();
    expect(saveButton).toHaveAttribute('data-dirty', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('Design saved');
  });

  it('connects undo, redo, and save buttons to the Zustand store stub', async () => {
    const user = userEvent.setup();
    renderStudio(1440);

    act(() => {
      useStudioSessionStore.getState().recordStubEdit();
    });

    const undoButton = screen.getByRole('button', { name: 'Undo' });
    const redoButton = screen.getByRole('button', { name: 'Redo' });
    const saveButton = screen.getByRole('button', { name: 'Save' });

    expect(undoButton).toBeEnabled();
    expect(redoButton).toBeDisabled();
    expect(saveButton).toBeEnabled();
    expect(saveButton).toHaveAttribute('data-dirty', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');

    await user.click(undoButton);
    expect(undoButton).toBeDisabled();
    expect(redoButton).toBeEnabled();
    expect(saveButton).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Design saved');

    await user.click(redoButton);
    expect(undoButton).toBeEnabled();
    expect(redoButton).toBeDisabled();
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    expect(saveButton).toBeDisabled();
    expect(saveButton).toHaveAttribute('data-dirty', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('Design saved');
  });

  it('surfaces save errors as alerts and keeps Save enabled for retry', async () => {
    const user = userEvent.setup();
    renderStudio(1440);

    act(() => {
      useStudioSessionStore.getState().recordStubEdit();
      useStudioSessionStore.getState().markSaveError();
    });

    expect(within(screen.getByRole('banner')).getByRole('alert')).toHaveTextContent('Save failed');
    const saveButton = screen.getByRole('button', { name: 'Save' });
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    expect(screen.getByRole('status')).toHaveTextContent('Design saved');
    expect(saveButton).toBeDisabled();
  });

  it('navigates immediately when clean and opens unsaved-changes dialog when dirty', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    renderStudio(1440, onBack);

    await user.click(screen.getByRole('button', { name: 'My designs' }));
    expect(onBack).toHaveBeenCalledTimes(1);

    act(() => {
      useStudioSessionStore.getState().recordStubEdit();
    });

    await user.click(screen.getByRole('button', { name: 'My designs' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Unsaved changes', { selector: 'h2' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(useStudioSessionStore.getState().isDirty).toBe(true);

    await user.click(screen.getByRole('button', { name: 'My designs' }));
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(onBack).toHaveBeenCalledTimes(2);
    expect(useStudioSessionStore.getState().isDirty).toBe(false);
  });

  it('renders Portuguese labels for history, save status, and unsaved dialog', async () => {
    const user = userEvent.setup();
    renderStudio(390, vi.fn(), 'pt-BR');

    expect(screen.getByRole('button', { name: 'Desfazer' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Refazer' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Design salvo');

    act(() => {
      useStudioSessionStore.getState().recordStubEdit();
    });

    expect(screen.getByRole('status')).toHaveTextContent('Alterações não salvas');
    await user.click(screen.getByRole('button', { name: 'Meus designs' }));
    expect(screen.getByRole('button', { name: 'Continuar editando' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descartar alterações' })).toBeInTheDocument();
  });
});
