import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';

import './styles/index.css';
import { App } from './app/App.tsx';
import { i18n, initializeLocale } from './i18n/index.ts';
import { initializeTheme } from './utils/index.ts';

initializeTheme();
initializeLocale(i18n);

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('WearCraft root element (#root) was not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </StrictMode>,
);
