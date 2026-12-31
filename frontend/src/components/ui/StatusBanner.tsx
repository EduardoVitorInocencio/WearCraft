import type { ReactNode } from 'react';

import { cn } from './cn.ts';

export type StatusBannerTone = 'info' | 'success' | 'warning' | 'error' | 'loading';

export interface StatusBannerProps {
  readonly tone: StatusBannerTone;
  readonly title: string;
  readonly description?: string;
  readonly action?: ReactNode;
  readonly className?: string;
}

const TONE_CONTAINER_CLASSES: Readonly<Record<StatusBannerTone, string>> = {
  info: 'border-border bg-surface-container text-foreground',
  loading: 'border-border bg-surface-container text-foreground',
  success: 'border-success/50 bg-surface text-foreground',
  warning: 'border-warning/50 bg-surface text-foreground',
  error: 'border-destructive/60 bg-surface text-foreground',
};

const TONE_TITLE_CLASSES: Readonly<Record<StatusBannerTone, string>> = {
  info: 'text-foreground',
  loading: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-destructive',
};

function StatusIndicator({ tone }: { readonly tone: StatusBannerTone }) {
  if (tone === 'loading') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="mt-0.5 size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
      >
        <circle
          cx="10"
          cy="10"
          r="7.5"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="2.5"
        />
        <path
          d="M17.5 10a7.5 7.5 0 0 0-7.5-7.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-1 inline-block size-2.5 shrink-0 rounded-pill',
        tone === 'error' && 'bg-destructive',
        tone === 'warning' && 'bg-warning',
        tone === 'success' && 'bg-success',
        tone === 'info' && 'bg-primary',
      )}
    />
  );
}

/**
 * Accessible status/feedback banner for loading, empty, success, warning, and error states.
 * Announces urgent tones via `role="alert"` and non-urgent tones via `role="status"`.
 */
export function StatusBanner({ tone, title, description, action, className }: StatusBannerProps) {
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      aria-busy={tone === 'loading' || undefined}
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 rounded-card border p-3.5 shadow-sm',
        TONE_CONTAINER_CLASSES[tone],
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <StatusIndicator tone={tone} />
        <div className="min-w-0 flex-1">
          <p className={cn('text-sm font-semibold', TONE_TITLE_CLASSES[tone])}>{title}</p>
          {description ? (
            <p className="mt-0.5 text-xs text-foreground-muted">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
