import { Suspense, lazy, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StudioShell } from '../components/layout/StudioShell.tsx';
import { PreferencesPage } from '../features/account/index.ts';
import { DEV_PLAYGROUND_PATH, shouldRenderDevPlayground } from './devRoute.ts';
import { DESIGNS_PATH, PREFERENCES_PATH, resolveAppRoute, STUDIO_PATH } from './routes.ts';

const LazyComponentPlayground = import.meta.env.DEV
  ? lazy(() => import('../features/devPlayground/ComponentPlaygroundPage.tsx'))
  : null;

export interface AppProps {
  readonly initialPathname?: string;
  readonly isDevBuild?: boolean;
}

function getInitialPathname(override?: string): string {
  if (override !== undefined) {
    return override;
  }
  if (typeof window !== 'undefined') {
    return window.location.pathname;
  }
  return '/';
}

export function App({ initialPathname, isDevBuild = import.meta.env.DEV }: AppProps = {}) {
  const { t } = useTranslation('common');
  const { t: studioT } = useTranslation('studio');
  const [pathname, setPathname] = useState<string>(() => getInitialPathname(initialPathname));

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  function navigateTo(nextPath: string): void {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
  }

  const route = resolveAppRoute(pathname, import.meta.env.DEV && isDevBuild);

  if (
    import.meta.env.DEV &&
    LazyComponentPlayground &&
    shouldRenderDevPlayground(pathname, isDevBuild)
  ) {
    return (
      <Suspense
        fallback={
          <main className="min-h-screen bg-background p-6 text-sm text-foreground-muted">
            Loading WearCraft Component Playground...
          </main>
        }
      >
        <LazyComponentPlayground onBackToApp={() => navigateTo('/')} />
      </Suspense>
    );
  }

  if (route === 'studio') {
    return <StudioShell onBackToDesigns={() => navigateTo(DESIGNS_PATH)} />;
  }

  if (route === 'preferences') {
    return (
      <PreferencesPage
        onBackToStudio={() => navigateTo(STUDIO_PATH)}
        onBackToDesigns={() => navigateTo(DESIGNS_PATH)}
      />
    );
  }

  if (route === 'designs' || route === 'not-found') {
    return (
      <main className="flex min-h-screen flex-col gap-4 bg-background p-4 text-foreground md:p-studio-edge">
        <h1 className="font-display text-2xl font-bold text-primary">
          {route === 'designs'
            ? studioT('navigation.designsTitle')
            : studioT('navigation.notFound')}
        </h1>
        {route === 'designs' ? (
          <p className="text-sm text-foreground-muted">{studioT('navigation.designsPending')}</p>
        ) : null}
        <nav className="flex flex-wrap gap-3" aria-label={t('app.name')}>
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              navigateTo('/');
            }}
            className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            {studioT('navigation.backHome')}
          </a>
          <a
            href={STUDIO_PATH}
            onClick={(event) => {
              event.preventDefault();
              navigateTo(STUDIO_PATH);
            }}
            className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            {studioT('navigation.openStudio')}
          </a>
        </nav>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col gap-3 bg-background p-6 font-sans text-foreground">
      <h1 className="font-display text-2xl font-bold tracking-tight text-primary">
        {t('app.name', { defaultValue: 'WearCraft' })}
      </h1>
      <p className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
        {t('app.tagline', { defaultValue: 'Imagine. Design. Wear.' })}
      </p>
      <p className="max-w-xl text-sm text-foreground-muted">
        {t('app.bootstrapSummary', {
          defaultValue:
            'Frontend design system configured. Shared UI controls, design tokens, and bilingual locales are ready for P04–P05.',
        })}
      </p>
      <nav className="flex flex-wrap gap-3" aria-label={t('app.name')}>
        <a
          href={STUDIO_PATH}
          onClick={(event) => {
            event.preventDefault();
            navigateTo(STUDIO_PATH);
          }}
          className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          {studioT('navigation.openStudio')}
        </a>
        <a
          href={DESIGNS_PATH}
          onClick={(event) => {
            event.preventDefault();
            navigateTo(DESIGNS_PATH);
          }}
          className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          {studioT('navigation.designsTitle')}
        </a>
        <a
          href={PREFERENCES_PATH}
          onClick={(event) => {
            event.preventDefault();
            navigateTo(PREFERENCES_PATH);
          }}
          className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          {studioT('shell.panels.preferences.title')}
        </a>
      </nav>
      {import.meta.env.DEV && isDevBuild ? (
        <div className="mt-2">
          <a
            href={DEV_PLAYGROUND_PATH}
            onClick={(event) => {
              event.preventDefault();
              navigateTo(DEV_PLAYGROUND_PATH);
            }}
            className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-4 text-xs font-semibold text-primary shadow-sm transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
          >
            Open Dev Component Playground ({DEV_PLAYGROUND_PATH})
          </a>
        </div>
      ) : null}
    </main>
  );
}
