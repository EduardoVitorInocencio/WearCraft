import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from './cn.ts';

export type SurfaceCardTone = 'elevated' | 'outlined' | 'inset';
export type SurfaceCardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface SurfaceCardProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'article' | 'section';
  readonly tone?: SurfaceCardTone;
  readonly padding?: SurfaceCardPadding;
  readonly interactive?: boolean;
  readonly children: ReactNode;
}

const TONE_CLASSES: Readonly<Record<SurfaceCardTone, string>> = {
  elevated: 'border-border bg-surface-elevated shadow-sm',
  outlined: 'border-border bg-surface shadow-none',
  inset: 'border-border bg-surface-container shadow-none',
};

const PADDING_CLASSES: Readonly<Record<SurfaceCardPadding, string>> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

/**
 * Business-independent surface card container styled strictly with WearCraft design tokens.
 */
export function SurfaceCard({
  as = 'div',
  tone = 'elevated',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: SurfaceCardProps) {
  const Component = as;

  return (
    <Component
      className={cn(
        'rounded-card border text-foreground',
        interactive &&
          'transition-shadow duration-150 ease-standard motion-reduce:transition-none hover:shadow-md',
        TONE_CLASSES[tone],
        PADDING_CLASSES[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
