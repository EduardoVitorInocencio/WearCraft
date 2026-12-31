import type { ReactNode } from 'react';

import { cn } from './cn.ts';
import { Tooltip as RadixTooltip } from './radixPrimitives.ts';

export interface TooltipProviderProps {
  readonly delayDuration?: number;
  readonly children: ReactNode;
}

export function TooltipProvider({ delayDuration = 200, children }: TooltipProviderProps) {
  return <RadixTooltip.Provider delayDuration={delayDuration}>{children}</RadixTooltip.Provider>;
}

export interface TooltipProps {
  readonly content: ReactNode;
  readonly side?: 'top' | 'right' | 'bottom' | 'left';
  readonly sideOffset?: number;
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Accessible hover/focus tooltip powered by Radix Tooltip.
 * Wraps icon-only or compact triggers without replacing their required `aria-label`.
 */
export function Tooltip({
  content,
  side = 'top',
  sideOffset = 6,
  children,
  className,
}: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={sideOffset}
          className={cn(
            'z-50 rounded-control border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-foreground shadow-md',
            className,
          )}
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
