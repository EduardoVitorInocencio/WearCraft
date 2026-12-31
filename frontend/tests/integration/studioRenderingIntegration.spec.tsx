import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it } from 'vitest';

import { StudioShell, type StudioShellProps } from '../../src/components/layout/StudioShell.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';
import type { SceneDiagnosticState } from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

function renderStudio(
  locale: 'en' | 'pt-BR' = 'en',
  sceneOverrides?: StudioShellProps['sceneOverrides'],
) {
  const i18n = createWearCraftI18nSync({ initialLocale: locale });
  return render(
    <I18nextProvider i18n={i18n}>
      <StudioShell onBackToDesigns={() => {}} sceneOverrides={sceneOverrides} />
    </I18nextProvider>,
  );
}

describe('P06-T008 rendering engine connected to StudioShell', () => {
  beforeEach(() => {
    useStudioSessionStore.getState().reset();
  });

  it('replaces the static placeholder with GarmentSceneFacade and wires viewport camera controls without mutating design state', async () => {
    const user = userEvent.setup();
    renderStudio('en');

    expect(screen.queryByText('Temporary preview')).not.toBeInTheDocument();

    const viewport = screen.getByRole('region', { name: 'Garment viewport' });
    const scene = viewport.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toBeInTheDocument();
    expect(scene).toHaveAttribute('data-camera-view', 'front');
    expect(scene).toHaveAttribute('data-lighting-preset', 'studio-neutral');

    await user.click(within(viewport).getByRole('tab', { name: 'Back' }));
    expect(scene).toHaveAttribute('data-camera-view', 'back');

    await user.keyboard('f');
    expect(scene).toHaveAttribute('data-camera-view', 'front');

    await user.click(within(viewport).getByRole('tab', { name: 'Back' }));
    expect(scene).toHaveAttribute('data-camera-view', 'back');

    await user.click(within(viewport).getByRole('button', { name: 'Rotate left' }));
    await user.click(within(viewport).getByRole('button', { name: 'Zoom in' }));
    await user.click(within(viewport).getByRole('button', { name: 'Reset view' }));
    expect(scene).toHaveAttribute('data-camera-view', 'front');

    const session = useStudioSessionStore.getState();
    expect(session.isDirty).toBe(false);
    expect(session.revision).toBe(0);
    expect(session.undoCount).toBe(0);
  });

  it('connects the Lighting and Camera inspector panels to the scene facade without mutating design state', async () => {
    const user = userEvent.setup();
    renderStudio('en');

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-lighting-preset', 'studio-neutral');

    await user.click(screen.getByRole('button', { name: 'Lighting' }));
    const lightingPanel = screen.getByRole('region', { name: 'Lighting' });
    const warmButton = within(lightingPanel).getByRole('button', { name: 'Warm daylight' });
    await user.click(warmButton);
    expect(warmButton).toHaveAttribute('aria-pressed', 'true');
    expect(scene).toHaveAttribute('data-lighting-preset', 'warm-daylight');

    const shadowsToggle = within(lightingPanel).getByRole('switch', {
      name: 'Studio contact shadows',
    });
    expect(shadowsToggle).toHaveAttribute('aria-checked', 'true');
    await user.click(shadowsToggle);
    expect(shadowsToggle).toHaveAttribute('aria-checked', 'false');

    await user.click(screen.getByRole('button', { name: 'Camera' }));
    const cameraPanel = screen.getByRole('region', { name: 'Camera' });
    expect(within(cameraPanel).getByText('Current view: Front')).toBeInTheDocument();
    expect(within(cameraPanel).getByText('Camera distance: 2.60m')).toBeInTheDocument();

    await user.click(within(cameraPanel).getByRole('button', { name: 'Zoom in' }));
    expect(within(cameraPanel).getByText('Camera distance: 2.25m')).toBeInTheDocument();

    await user.click(within(cameraPanel).getByRole('button', { name: 'Back' }));
    expect(within(cameraPanel).getByText('Current view: Back')).toBeInTheDocument();
    expect(scene).toHaveAttribute('data-camera-view', 'back');

    await user.click(within(cameraPanel).getByRole('button', { name: 'Reset view' }));
    expect(within(cameraPanel).getByText('Current view: Front')).toBeInTheDocument();
    expect(within(cameraPanel).getByText('Camera distance: 2.60m')).toBeInTheDocument();

    expect(useStudioSessionStore.getState().isDirty).toBe(false);
  });

  it('surfaces unsupported WebGL diagnostics inside StudioShell and supports Portuguese lighting/camera labels', async () => {
    const user = userEvent.setup();
    const diagnostics: SceneDiagnosticState[] = [];

    renderStudio('pt-BR', {
      checkWebGL: () => ({
        supported: false,
        version: null,
        reason: 'Simulated unsupported WebGL in studio integration test.',
      }),
      onDiagnosticChange: (next) => diagnostics.push(next),
    });

    const scene = document.querySelector('[data-garment-id="tshirt-classic-v1"]');
    expect(scene).toHaveAttribute('data-scene-status', 'unsupported-webgl');
    expect(scene).toHaveAttribute('data-scene-error-kind', 'unsupported-webgl');
    expect(screen.getByText('WEBGL_UNSUPPORTED')).toBeInTheDocument();
    expect(diagnostics.some((d) => d.status === 'unsupported-webgl')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Iluminação' }));
    const lightingPanel = screen.getByRole('region', { name: 'Iluminação' });
    expect(
      within(lightingPanel).getByRole('button', { name: 'Alto contraste' }),
    ).toBeInTheDocument();
  });
});
