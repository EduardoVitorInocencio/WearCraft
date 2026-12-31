import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { normalizeLocale } from '../../i18n/index.ts';
import { resolveInitialTheme, setThemeMode, type ThemeMode } from '../../utils/theme.ts';
import { PLAYGROUND_ENTRIES } from './playgroundEntries.ts';
import { PLAYGROUND_COPY, type PlaygroundLocale } from './playgroundCopy.ts';
import {
  DEV_PLAYGROUND_BUILD_MARKER,
  PLAYGROUND_CATEGORIES,
  type PlaygroundCategory,
  type PlaygroundEntry,
} from './playgroundRegistry.ts';
import { PlaygroundPreviewBoundary } from './PlaygroundPreviewBoundary.tsx';

type PreviewThemeMode = ThemeMode | 'split';
type CategoryFilter = 'all' | PlaygroundCategory;

export interface ComponentPlaygroundPageProps {
  readonly entries?: readonly PlaygroundEntry[];
  readonly initialPreviewMode?: PreviewThemeMode;
  readonly initialLocale?: PlaygroundLocale;
  readonly onBackToApp?: () => void;
}

export function ComponentPlaygroundPage({
  entries = PLAYGROUND_ENTRIES,
  initialPreviewMode,
  initialLocale,
  onBackToApp,
}: ComponentPlaygroundPageProps) {
  const { i18n } = useTranslation();

  const [previewMode, setPreviewMode] = useState<PreviewThemeMode>(
    () => initialPreviewMode ?? resolveInitialTheme(),
  );
  const [locale, setLocale] = useState<PlaygroundLocale>(
    () => initialLocale ?? normalizeLocale(i18n.language),
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const copy = PLAYGROUND_COPY[locale];

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: entries.length,
      foundations: 0,
      primitives: 0,
      wearcraft: 0,
    };
    for (const entry of entries) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        entry.id,
        entry.name,
        entry.taskRef,
        entry.sourcePath ?? '',
        ...(entry.componentSources ?? []).flatMap((component) => [
          component.name,
          component.sourcePath,
        ]),
        entry.description.en,
        entry.description['pt-BR'],
        ...entry.variants.flatMap((v) => [v.id, v.label.en, v.label['pt-BR']]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [categoryFilter, entries, searchQuery]);

  function handlePreviewModeChange(nextMode: PreviewThemeMode): void {
    setPreviewMode(nextMode);
    if (nextMode === 'light' || nextMode === 'dark') {
      setThemeMode(nextMode);
    }
  }

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  function handleLocaleChange(nextLocale: PlaygroundLocale): void {
    setLocale(nextLocale);
    void i18n.changeLanguage(nextLocale);
  }

  function handleClearFilters(): void {
    setCategoryFilter('all');
    setSearchQuery('');
  }

  const activeThemes: readonly ThemeMode[] =
    previewMode === 'split' ? ['light', 'dark'] : [previewMode];

  const categoryOptions: readonly CategoryFilter[] = ['all', ...PLAYGROUND_CATEGORIES];

  return (
    <div
      data-playground-marker={DEV_PLAYGROUND_BUILD_MARKER}
      className="min-h-screen bg-background text-foreground font-sans"
    >
      <div
        role="status"
        className="border-b border-border bg-surface-high px-4 py-2 text-xs text-foreground sm:px-6"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill bg-ai-accent px-2.5 py-0.5 font-semibold text-on-primary">
              {copy.devBadge}
            </span>
            <span>{copy.devWarning}</span>
          </div>
          {onBackToApp ? (
            <button
              type="button"
              onClick={onBackToApp}
              className="min-h-touch-target rounded-control border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy.backToApp}
            </button>
          ) : null}
        </div>
      </div>

      <header className="border-b border-border bg-surface px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              {copy.title}
            </h1>
            <p className="max-w-3xl text-sm text-foreground-muted">{copy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div
              role="group"
              aria-label={copy.previewModeLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'light', label: copy.previewLight },
                  { id: 'dark', label: copy.previewDark },
                  { id: 'split', label: copy.previewSplit },
                ] as const
              ).map((option) => {
                const isSelected = previewMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handlePreviewModeChange(option.id)}
                    className={`min-h-touch-target rounded-control border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-surface-container text-foreground hover:bg-secondary'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div role="group" aria-label={copy.localeLabel} className="flex items-center gap-2">
              {(
                [
                  { id: 'en', label: 'English (en)' },
                  { id: 'pt-BR', label: 'Português (pt-BR)' },
                ] as const
              ).map((option) => {
                const isSelected = locale === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleLocaleChange(option.id)}
                    className={`min-h-touch-target rounded-control border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-surface-container text-foreground hover:bg-secondary'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <nav aria-label={copy.categoryNavLabel} className="flex flex-wrap gap-2">
              {categoryOptions.map((category) => {
                const isSelected = categoryFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setCategoryFilter(category)}
                    className={`min-h-touch-target rounded-pill border px-3.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-surface text-foreground hover:bg-secondary'
                    }`}
                  >
                    {copy.categories[category]} ({categoryCounts[category]})
                  </button>
                );
              })}
            </nav>

            <div className="flex min-w-60 flex-1 flex-col gap-1 sm:max-w-xs">
              <label
                htmlFor="playground-search"
                className="text-xs font-medium text-foreground-muted"
              >
                {copy.searchLabel}
              </label>
              <input
                id="playground-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={copy.searchPlaceholder}
                className="min-h-touch-target rounded-control border border-border bg-surface-low px-3 text-sm text-foreground placeholder:text-foreground-muted focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
        {filteredEntries.length === 0 ? (
          <section className="rounded-sheet border border-border bg-surface p-6 text-center shadow-sm">
            <h2 className="font-display text-lg font-bold text-foreground">
              {searchQuery.trim() ? copy.emptySearchTitle : copy.emptyCategoryTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-foreground-muted">
              {searchQuery.trim() ? copy.emptySearchDescription : copy.emptyCategoryDescription}
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 min-h-touch-target rounded-control bg-primary px-4 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy.clearFilters}
            </button>
          </section>
        ) : (
          filteredEntries.map((entry) => (
            <section
              key={entry.id}
              aria-labelledby={`entry-heading-${entry.id}`}
              className="rounded-sheet border border-border bg-surface p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id={`entry-heading-${entry.id}`}
                      className="font-display text-lg font-bold text-foreground"
                    >
                      {entry.name}
                    </h2>
                    <span className="rounded-pill border border-border bg-surface-container px-2.5 py-0.5 font-mono text-xs text-foreground-muted">
                      {entry.taskRef}
                    </span>
                    <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">
                      {entry.status === 'available' ? copy.statusAvailable : copy.statusPlanned}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-foreground-muted">{entry.description[locale]}</p>
                  {entry.sourcePath ? (
                    <p className="mt-1 font-mono text-[11px] text-foreground-muted">
                      {entry.sourcePath}
                    </p>
                  ) : null}
                  {entry.componentSources?.length ? (
                    <ul
                      aria-label={copy.componentSourcesLabel}
                      className="mt-3 flex flex-col gap-1"
                    >
                      {entry.componentSources.map((component) => (
                        <li
                          key={component.name}
                          className="flex flex-wrap items-baseline gap-x-2 text-xs"
                        >
                          <span className="font-semibold text-foreground">{component.name}</span>
                          <code className="break-all text-[11px] text-foreground-muted">
                            {component.sourcePath}
                          </code>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <span className="font-mono text-xs text-foreground-muted">
                  {copy.variantCount(entry.variants.length)}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-5">
                {entry.variants.map((variant) => (
                  <div key={variant.id} className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {variant.label[locale]}
                      </h3>
                      <span className="font-mono text-xs text-foreground-muted">{variant.id}</span>
                    </div>
                    {variant.description ? (
                      <p className="text-xs text-foreground-muted">{variant.description[locale]}</p>
                    ) : null}

                    <div
                      className={`grid gap-4 ${
                        activeThemes.length === 2 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {activeThemes.map((previewTheme) => (
                        <div
                          key={previewTheme}
                          data-theme={previewTheme}
                          className={`rounded-panel border border-border bg-background p-4 text-foreground ${
                            previewTheme === 'dark' ? 'dark' : ''
                          }`}
                        >
                          <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                            <span className="text-xs font-semibold text-foreground-muted">
                              {previewTheme === 'light'
                                ? copy.lightSurfaceHeading
                                : copy.darkSurfaceHeading}
                            </span>
                            <span className="font-mono text-[11px] text-foreground-muted">
                              data-theme=&quot;{previewTheme}&quot; · {locale}
                            </span>
                          </div>
                          <PlaygroundPreviewBoundary
                            title={copy.variantErrorTitle}
                            description={copy.variantErrorDescription}
                            resetKey={`${entry.id}-${variant.id}-${previewTheme}-${locale}`}
                          >
                            {variant.render({ locale, theme: previewTheme })}
                          </PlaygroundPreviewBoundary>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </main>
    </div>
  );
}

export default ComponentPlaygroundPage;
