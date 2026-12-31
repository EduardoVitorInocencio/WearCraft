import { useTranslation } from 'react-i18next';

import { Button } from '../../components/ui/index.ts';
import { MockAccountCard } from './MockAccountCard.tsx';
import { PreferencesControls } from './PreferencesControls.tsx';

export interface PreferencesPageProps {
  readonly onBackToStudio: () => void;
  readonly onBackToDesigns: () => void;
}

/**
 * Full Profile & Preferences screen aligned with Figma Desktop `12:971` and Mobile `13:1077`.
 */
export function PreferencesPage({ onBackToStudio, onBackToDesigns }: PreferencesPageProps) {
  const { t } = useTranslation('account');
  const { t: commonT } = useTranslation('common');

  return (
    <main className="min-h-screen bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-foreground md:px-studio-edge md:py-studio-edge">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6">
        <header className="flex min-h-[54px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-primary">
              {commonT('app.name')}
            </span>
            <Button variant="ghost" size="sm" onClick={onBackToDesigns}>
              {t('page.backToDesigns')}
            </Button>
          </div>
          <Button variant="primary" size="sm" onClick={onBackToStudio}>
            {t('page.backToStudio')}
          </Button>
        </header>

        <div className="mx-auto flex w-full max-w-[768px] flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-foreground">{t('page.title')}</h1>
            <p className="font-sans text-sm text-foreground-muted">{t('page.subtitle')}</p>
          </div>

          <MockAccountCard />
          <PreferencesControls />
        </div>
      </div>
    </main>
  );
}
