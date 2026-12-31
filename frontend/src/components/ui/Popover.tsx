import type { ReactNode } from 'react';

import { cn } from './cn.ts';
import { IconButton } from './IconButton.tsx';
import { Popover } from './radixPrimitives.ts';

export interface PopoverPanelProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly trigger: ReactNode;
  readonly title?: string;
  readonly closeLabel?: string;
  readonly showClose?: boolean;
  readonly side?: 'top' | 'right' | 'bottom' | 'left';
  readonly align?: 'start' | 'center' | 'end';
  readonly sideOffset?: number;
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Accessible anchored popover container powered by Radix Popover.
 */
export function PopoverPanel({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  closeLabel = 'Close popover',
  showClose = false,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  children,
  className,
}: PopoverPanelProps) {
  const shouldRenderHeader = Boolean(title) || showClose;

  return (
    <Popover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn(
            'z-50 w-72 rounded-panel border border-border bg-surface-elevated p-4 text-foreground shadow-md',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          {shouldRenderHeader ? (
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-2">
              {title ? <p className="text-sm font-semibold text-foreground">{title}</p> : <span />}
              <Popover.Close asChild>
                <IconButton aria-label={closeLabel} variant="ghost" shape="pill">
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
                    <path
                      d="M5 5l10 10M15 5 5 15"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </IconButton>
              </Popover.Close>
            </div>
          ) : null}
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
