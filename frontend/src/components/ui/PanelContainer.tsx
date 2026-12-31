import { useId, type ReactNode } from 'react';

import { cn } from './cn.ts';
import { IconButton } from './IconButton.tsx';

export type PanelPresentation = 'floating' | 'sheet';
export type PanelSize = 'inspector' | 'drawer' | 'auto';
export type PanelSheetState = 'collapsed' | 'partial' | 'expanded';

export interface PanelContainerProps {
  readonly open?: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly headerBadge?: ReactNode;
  readonly presentation?: PanelPresentation;
  readonly size?: PanelSize;
  readonly sheetState?: PanelSheetState;
  readonly onToggleSheetState?: () => void;
  readonly sheetToggleLabel?: string;
  readonly onClose?: () => void;
  readonly closeLabel?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

const SIZE_CLASSES: Readonly<Record<PanelSize, string>> = {
  inspector: 'w-full max-w-inspector',
  drawer: 'w-full max-w-ai-drawer',
  auto: 'w-full',
};

const SHEET_HEIGHT_CLASSES: Readonly<Record<PanelSheetState, string>> = {
  collapsed: 'max-h-20 overflow-hidden',
  partial: 'max-h-[462px]',
  expanded: 'max-h-[568px]',
};

/**
 * Reusable contextual panel container for desktop floating panels (`w-80` / `w-96`)
 * and responsive mobile bottom sheets (`collapsed` / `partial` / `expanded`).
 * Carries visual layout and accessibility structure only — zero domain rules.
 */
export function PanelContainer({
  open = true,
  title,
  subtitle,
  headerBadge,
  presentation = 'floating',
  size = 'inspector',
  sheetState = 'partial',
  onToggleSheetState,
  sheetToggleLabel = 'Toggle panel height',
  onClose,
  closeLabel = 'Close panel',
  footer,
  children,
  className,
}: PanelContainerProps) {
  const titleId = useId();

  if (!open) {
    return null;
  }

  const isSheet = presentation === 'sheet';

  return (
    <section
      aria-labelledby={titleId}
      data-presentation={presentation}
      data-sheet-state={isSheet ? sheetState : undefined}
      className={cn(
        'flex flex-col border border-border bg-surface-elevated text-foreground shadow-lg',
        'transition-all duration-200 ease-standard motion-reduce:transition-none',
        isSheet ? 'w-full rounded-t-sheet' : cn('rounded-sheet', SIZE_CLASSES[size]),
        isSheet && SHEET_HEIGHT_CLASSES[sheetState],
        className,
      )}
    >
      {isSheet && onToggleSheetState ? (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            aria-label={sheetToggleLabel}
            aria-expanded={sheetState === 'expanded'}
            onClick={onToggleSheetState}
            className="inline-flex min-h-touch-target w-28 items-center justify-center rounded-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true" className="h-1.5 w-12 rounded-pill bg-border" />
          </button>
        </div>
      ) : null}

      <header className="flex items-start justify-between gap-3 border-b border-border px-panel-pad py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={titleId} className="font-display text-base font-bold text-foreground">
              {title}
            </h2>
            {headerBadge}
          </div>
          {subtitle ? <p className="mt-0.5 text-xs text-foreground-muted">{subtitle}</p> : null}
        </div>

        {onClose ? (
          <IconButton aria-label={closeLabel} variant="ghost" shape="pill" onClick={onClose}>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
              <path
                d="M5 5l10 10M15 5 5 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </IconButton>
        ) : null}
      </header>

      {isSheet && sheetState === 'collapsed' ? null : (
        <div className="flex-1 overflow-y-auto px-panel-pad py-4">{children}</div>
      )}

      {footer && !(isSheet && sheetState === 'collapsed') ? (
        <footer className="border-t border-border px-panel-pad py-3">{footer}</footer>
      ) : null}
    </section>
  );
}
