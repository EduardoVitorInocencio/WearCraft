import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it } from 'vitest';

import { App } from '../../src/app/App.tsx';
import { createWearCraftI18nSync } from '../../src/i18n/index.ts';

describe('Vitest and React Testing Library toolchain setup', () => {
  it('renders the bootstrap shell inside jsdom with jest-dom matchers', () => {
    const testI18n = createWearCraftI18nSync({ initialLocale: 'en' });
    render(
      <I18nextProvider i18n={testI18n}>
        <App />
      </I18nextProvider>,
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'WearCraft' })).toBeInTheDocument();
  });
});
