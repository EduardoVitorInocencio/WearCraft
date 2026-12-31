import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from '../../src/app/App.tsx';

describe('Vitest and React Testing Library toolchain setup', () => {
  it('renders the bootstrap shell inside jsdom with jest-dom matchers', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'WearCraft' })).toBeInTheDocument();
  });
});
