import { useTranslation } from 'react-i18next';

import { SurfaceCard, cn } from '../../components/ui/index.ts';
import type { SupportedLocale } from '../../i18n/index.ts';
import { usePreferencesStore } from '../../store/index.ts';
import type { ThemeMode } from '../../utils/theme.ts';

export interface PreferencesControlsProps {
  readonly compact?: boolean;
}

const OPTION_BASE_CLASSES =
  'inline-flex min-h-touch-target flex-1 items-center justify-center rounded-pill px-4 font-display text-sm font-bold transition-colors duration-150 ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none';

/**
 * Figma 12:971 / 13:1077 Appearance (Light/Dark) and Language (pt-BR/en) preference cards.
 * Theme changes update UI tokens only and never mutate garment colors (FR-PREF-001).
 */
export function PreferencesControls({ compact = false }: PreferencesControlsProps) {
  const { t, i18n } = useTranslation('account');
  const theme = usePreferencesStore((state) => state.theme);
  const locale = usePreferencesStore((state) => state.locale);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const setLocale = usePreferencesStore((state) => state.setLocale);

  const themeOptions: readonly { readonly id: ThemeMode; readonly label: string }[] = [
    { id: 'light', label: t('appearance.light') },
    { id: 'dark', label: t('appearance.dark') },
  ];

  const localeOptions: readonly { readonly id: SupportedLocale; readonly label: string }[] = [
    { id: 'pt-BR', label: t('language.ptBR') },
    { id: 'en', label: t('language.en') },
  ];

  const activeThemeLabel = theme === 'dark' ? t('appearance.dark') : t('appearance.light');
  const activeLocaleLabel = locale === 'pt-BR' ? t('language.ptBR') : t('language.en');

  return (
    <div className="flex flex-col gap-3">
      <SurfaceCard
        as="section"
        aria-label={t('appearance.title')}
        tone="elevated"
        padding={compact ? 'md' : 'lg'}
        className="flex flex-col gap-3 rounded-sheet"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold text-foreground">
            {t('appearance.title')}
          </h3>
          <span className="font-sans text-xs text-foreground-muted">
            {t('appearance.currentThemeLabel')}:{' '}
            <strong className="text-foreground">{activeThemeLabel}</strong>
          </span>
        </div>

        <p className="font-sans text-xs text-foreground-muted">{t('appearance.description')}</p>

        <div role="group" aria-label={t('appearance.title')} className="flex flex-wrap gap-2">
          {themeOptions.map((option) => {
            const isSelected = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setTheme(option.id)}
                className={cn(
                  OPTION_BASE_CLASSES,
                  isSelected
                    ? 'border-2 border-ring bg-surface-container text-foreground'
                    : 'border border-border bg-surface text-foreground hover:bg-surface-container',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="font-sans text-xs text-foreground-muted">
          {t('appearance.garmentInvariantNote')}
        </p>
      </SurfaceCard>

      <SurfaceCard
        as="section"
        aria-label={t('language.title')}
        tone="elevated"
        padding={compact ? 'md' : 'lg'}
        className="flex flex-col gap-3 rounded-sheet"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold text-foreground">
            {t('language.title')}
          </h3>
          <span className="font-sans text-xs text-foreground-muted">
            {t('language.currentLocaleLabel')}:{' '}
            <strong className="text-foreground">{activeLocaleLabel}</strong>
          </span>
        </div>

        <p className="font-sans text-xs text-foreground-muted">{t('language.description')}</p>

        <div role="group" aria-label={t('language.title')} className="flex flex-wrap gap-2">
          {localeOptions.map((option) => {
            const isSelected = locale === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setLocale(option.id, i18n)}
                className={cn(
                  OPTION_BASE_CLASSES,
                  isSelected
                    ? 'border-2 border-ring bg-surface-container text-foreground'
                    : 'border border-border bg-surface text-foreground hover:bg-surface-container',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </SurfaceCard>
    </div>
  );
}
