import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  GarmentViewportFrame,
  StaticGarmentPlaceholder,
} from '../../src/components/shared/index.ts';
import { StaticGarmentPlaceholderDemo } from '../../src/features/devPlayground/wearcraftDemoComponents.tsx';

describe('Static garment placeholder (P04-T004)', () => {
  it('renders a fixed, labeled shirt inside the ready studio viewport', () => {
    render(
      <GarmentViewportFrame angle="front" onAngleChange={vi.fn()}>
        <StaticGarmentPlaceholder
          angle="front"
          garmentLabel="Static T-shirt, front view"
          temporaryLabel="Static preview"
          replacementLabel="3D viewport replaces it in P06."
        />
      </GarmentViewportFrame>,
    );

    const placeholder = document.querySelector('[data-static-garment-placeholder]');
    expect(placeholder).not.toBeNull();
    expect(placeholder).toHaveAttribute('data-view-angle', 'front');
    expect(screen.getByRole('img', { name: 'Static T-shirt, front view' })).toBeInTheDocument();
    expect(screen.getByText('Static preview')).toBeInTheDocument();
    expect(screen.getByText('3D viewport replaces it in P06.')).toBeInTheDocument();
    expect(placeholder?.querySelectorAll('button, input, select, textarea')).toHaveLength(0);
    expect(placeholder?.querySelector('path')?.getAttribute('fill')).toBe('var(--swatch-ivory)');
  });

  it('shows distinct front and back silhouettes through the viewport controls', async () => {
    const user = userEvent.setup();
    render(<StaticGarmentPlaceholderDemo locale="en" />);

    const placeholder = document.querySelector('[data-static-garment-placeholder]');
    const shirt = screen.getByRole('img', { name: 'Static T-shirt, front view' });
    const frontShape = shirt.querySelector('path')?.getAttribute('d');

    await user.click(screen.getByRole('tab', { name: 'Back' }));
    expect(placeholder).toHaveAttribute('data-view-angle', 'back');
    expect(screen.getByRole('img', { name: 'Static T-shirt, back view' })).toBeInTheDocument();
    expect(shirt.querySelector('path')?.getAttribute('d')).not.toBe(frontShape);

    await user.click(screen.getByRole('button', { name: 'Reset view' }));
    expect(placeholder).toHaveAttribute('data-view-angle', 'front');
  });

  it('uses Portuguese labels in the development preview', () => {
    render(<StaticGarmentPlaceholderDemo locale="pt-BR" />);
    expect(
      screen.getByRole('img', { name: 'Camiseta estática, vista frontal' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Prévia estática')).toBeInTheDocument();
    expect(screen.getByText(/viewport 3D a substitui na P06/)).toBeInTheDocument();
  });

  it('keeps the placeholder hidden while the viewport reports an error', () => {
    render(
      <GarmentViewportFrame status="error" angle="front" onAngleChange={vi.fn()}>
        <StaticGarmentPlaceholder
          angle="front"
          garmentLabel="Static T-shirt"
          temporaryLabel="Static preview"
          replacementLabel="3D in P06"
        />
      </GarmentViewportFrame>,
    );
    expect(screen.queryByRole('img', { name: 'Static T-shirt' })).not.toBeInTheDocument();
    expect(screen.getByText('Garment could not be displayed')).toBeInTheDocument();
  });
});
