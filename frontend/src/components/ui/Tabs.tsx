import type { ReactNode } from 'react';

import { cn } from './cn.ts';
import { Tabs } from './radixPrimitives.ts';

export type SegmentedTabsVariant = 'pill' | 'underline';

export interface SegmentedTabItem {
  readonly id: string;
  readonly label: string;
  readonly content?: ReactNode;
  readonly disabled?: boolean;
}

export interface SegmentedTabsProps {
  readonly items: readonly SegmentedTabItem[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly variant?: SegmentedTabsVariant;
  readonly ariaLabel?: string;
  readonly className?: string;
}

/**
 * Accessible segmented tabs powered by Radix Tabs.
 * Supports pill (segmented bar) and underline variants with full keyboard arrow navigation.
 */
export function SegmentedTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = 'pill',
  ariaLabel,
  className,
}: SegmentedTabsProps) {
  const resolvedDefault = defaultValue ?? (value === undefined ? items[0]?.id : undefined);
  const hasContent = items.some((item) => item.content !== undefined);

  return (
    <Tabs.Root
      value={value}
      defaultValue={resolvedDefault}
      onValueChange={onValueChange}
      className={cn('flex flex-col gap-3', className)}
    >
      <Tabs.List
        aria-label={ariaLabel}
        className={cn(
          'inline-flex items-center gap-1',
          variant === 'pill'
            ? 'rounded-pill border border-border bg-surface-container p-1'
            : 'border-b border-border',
        )}
      >
        {items.map((item) => (
          <Tabs.Trigger
            key={item.id}
            value={item.id}
            disabled={item.disabled}
            className={cn(
              'inline-flex min-h-touch-target sm:min-h-control flex-1 items-center justify-center px-3.5 text-xs font-semibold',
              'transition-colors duration-150 ease-standard motion-reduce:transition-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:pointer-events-none disabled:opacity-50',
              variant === 'pill'
                ? 'rounded-pill text-foreground-muted hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-on-primary data-[state=active]:shadow-sm'
                : 'border-b-2 border-transparent pb-2 text-foreground-muted hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-primary',
            )}
          >
            {item.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {hasContent
        ? items.map((item) =>
            item.content !== undefined ? (
              <Tabs.Content
                key={item.id}
                value={item.id}
                className="rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.content}
              </Tabs.Content>
            ) : null,
          )
        : null}
    </Tabs.Root>
  );
}
