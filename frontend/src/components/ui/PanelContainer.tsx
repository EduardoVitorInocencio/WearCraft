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
  readonly headerIcon?: ReactNode;
  readonly headerBadge?: ReactNode;
  readonly presentation?: PanelPresentation;
  readonly size?: PanelSize;
  readonly sheetState?: PanelSheetState;
  readonly onToggleSheetState?: () => void;
  readonly sheetToggleLabel?: string;
  readonly sheetStatusLabel?: string;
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
 * Reusable contextual panel container for desktop floating panels (`w-80` / `w-96`, Figma 18:13221)
 * and responsive mobile bottom sheets (`collapsed` / `partial` / `expanded`, Figma 18:25578 / 18:23874).
 * Carries visual layout and accessibility structure only — zero domain rules.
 */
export function PanelContainer({
  open = true,
  title,
  subtitle,
  headerIcon,
  headerBadge,
  presentation = 'floating',
  size = 'inspector',
  sheetState = 'partial',
  onToggleSheetState,
  sheetToggleLabel = 'Toggle panel height',
  sheetStatusLabel,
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
        'flex flex-col text-foreground',
        'transition-all duration-200 ease-standard motion-reduce:transition-none',
        isSheet
          ? 'w-full gap-2'
          : cn(
              'rounded-sheet border border-border bg-surface-elevated shadow-lg',
              SIZE_CLASSES[size],
            ),
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-col',
          isSheet &&
            cn(
              'overflow-hidden rounded-sheet border border-border bg-surface-elevated shadow-lg',
              SHEET_HEIGHT_CLASSES[sheetState],
            ),
        )}
      >
        <header className="flex items-center justify-between gap-2 px-panel-pad pt-panel-pad pb-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {headerIcon ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-icon shrink-0 items-center justify-center text-foreground"
                >
                  {headerIcon}
                </span>
              ) : null}
              <h2 id={titleId} className="font-display text-lg font-bold leading-7 text-foreground">
                {title}
              </h2>
              {headerBadge}
            </div>
            {subtitle ? <p className="mt-0.5 text-xs text-foreground-muted">{subtitle}</p> : null}
          </div>

          {onClose ? (
            <IconButton
              aria-label={closeLabel}
              variant="secondary"
              shape="pill"
              onClick={onClose}
              className="size-touch-target shrink-0 bg-surface"
            >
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
          <div className="flex-1 overflow-y-auto px-panel-pad pb-panel-pad pt-1">{children}</div>
        )}

        {footer && !(isSheet && sheetState === 'collapsed') ? (
          <footer className="border-t border-border px-panel-pad py-3">{footer}</footer>
        ) : null}
      </div>

      {isSheet && onToggleSheetState ? (
        <div className="flex min-h-12 items-center justify-between gap-2 rounded-sheet border border-border bg-surface-elevated py-1 pl-4 pr-1 shadow-md">
          <span className="font-sans text-xs text-foreground-muted">
            {sheetStatusLabel ?? title}
          </span>
          <button
            type="button"
            aria-label={sheetToggleLabel}
            aria-expanded={sheetState === 'expanded'}
            onClick={onToggleSheetState}
            className="inline-flex size-touch-target items-center justify-center rounded-pill border border-border bg-surface font-display text-sm font-bold text-foreground transition-colors duration-150 ease-standard hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <span aria-hidden="true">{sheetState === 'expanded' ? '⌄' : '⌃'}</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
