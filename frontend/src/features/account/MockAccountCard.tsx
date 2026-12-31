import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Badge, Button, SurfaceCard, TextField } from '../../components/ui/index.ts';
import { usePreferencesStore } from '../../store/index.ts';

export interface MockAccountCardProps {
  readonly compact?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

/**
 * Figma 12:971 / 13:1077 Identity & Simulated Session card.
 * Always displays an explicit simulated-session badge during the frontend mock phase (P05-T004).
 */
export function MockAccountCard({ compact = false }: MockAccountCardProps) {
  const { t } = useTranslation('account');
  const mockSession = usePreferencesStore((state) => state.mockSession);
  const signInMock = usePreferencesStore((state) => state.signInMock);
  const signOutMock = usePreferencesStore((state) => state.signOutMock);

  const [displayName, setDisplayName] = useState(mockSession.displayName);
  const [email, setEmail] = useState(mockSession.email);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const ok = signInMock({ displayName, email });
    if (!ok) {
      setEmailError(t('auth.emailError'));
      return;
    }
    setEmailError(undefined);
  }

  return (
    <SurfaceCard
      as="section"
      aria-label={t('auth.sectionTitle')}
      tone="elevated"
      padding={compact ? 'md' : 'lg'}
      className="flex flex-col gap-3 rounded-sheet"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-foreground">
          {t('auth.sectionTitle')}
        </h3>
        <Badge tone="warning" size="sm">
          {t('auth.simulatedBadge')}
        </Badge>
      </div>

      <p className="font-sans text-xs text-foreground-muted">{t('auth.simulatedNotice')}</p>

      {mockSession.signedIn ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-primary font-display text-base font-bold text-on-primary"
            >
              {getInitials(mockSession.displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-foreground">
                {mockSession.displayName}
              </p>
              <p className="truncate font-sans text-xs text-foreground-muted">
                {mockSession.email}
              </p>
              <p className="font-sans text-xs text-success">{t('auth.signedInStatus')}</p>
            </div>
          </div>

          <Button variant="secondary" size="sm" onClick={signOutMock}>
            {t('auth.signOutAction')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 pt-1">
          <p className="font-sans text-xs text-foreground-muted">{t('auth.signedOutStatus')}</p>
          <TextField
            label={t('auth.nameLabel')}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
          <TextField
            label={t('auth.emailLabel')}
            type="email"
            value={email}
            errorText={emailError}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) setEmailError(undefined);
            }}
          />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              {t('auth.signInAction')}
            </Button>
          </div>
        </form>
      )}
    </SurfaceCard>
  );
}
