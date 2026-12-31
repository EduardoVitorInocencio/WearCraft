import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from './cn.ts';

export type BadgeTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'destructive';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: BadgeTone;
  readonly size?: BadgeSize;
  readonly children: ReactNode;
}

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  neutral: 'border-border bg-surface-container text-foreground',
  primary: 'border-transparent bg-primary text-on-primary',
  accent: 'border-ai-accent/40 bg-surface text-ai-accent',
  success: 'border-success/40 bg-surface text-success',
  warning: 'border-warning/40 bg-surface text-warning',
  destructive: 'border-destructive/40 bg-surface text-destructive',
};

const SIZE_CLASSES: Readonly<Record<BadgeSize, string>> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
};

/**
 * Semantic status/metadata pill badge styled strictly with WearCraft design tokens.
 * Always pairs visual tone with explicit text labels (WCAG 2.2 AA).
 */
export function Badge({ tone = 'neutral', size = 'md', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-pill border font-sans font-semibold leading-tight',
        TONE_CLASSES[tone],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
