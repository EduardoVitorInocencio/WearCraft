import { Fragment, type ReactNode } from 'react';

import { cn } from './cn.ts';
import { DropdownMenu } from './radixPrimitives.ts';

export interface ActionDropdownItem {
  readonly id: string;
  readonly label: string;
  readonly onSelect: () => void;
  readonly tone?: 'default' | 'destructive';
  readonly disabled?: boolean;
  readonly separatorBefore?: boolean;
}

export interface ActionDropdownProps {
  readonly trigger: ReactNode;
  readonly items: readonly ActionDropdownItem[];
  readonly menuLabel?: string;
  readonly align?: 'start' | 'center' | 'end';
  readonly sideOffset?: number;
  readonly className?: string;
}

/**
 * Accessible action dropdown menu powered by Radix DropdownMenu.
 * Supports keyboard navigation (Enter/Space/Arrow keys/Escape), disabled items, and destructive tone.
 */
export function ActionDropdown({
  trigger,
  items,
  menuLabel,
  align = 'end',
  sideOffset = 6,
  className,
}: ActionDropdownProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={sideOffset}
          className={cn(
            'z-50 min-w-48 rounded-panel border border-border bg-surface-elevated p-1.5 text-foreground shadow-md',
            'focus-visible:outline-none',
            className,
          )}
        >
          {menuLabel ? (
            <DropdownMenu.Label className="px-3 py-1.5 text-xs font-semibold text-foreground-muted">
              {menuLabel}
            </DropdownMenu.Label>
          ) : null}

          {items.map((item) => (
            <Fragment key={item.id}>
              {item.separatorBefore ? (
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
              ) : null}
              <DropdownMenu.Item
                disabled={item.disabled}
                onSelect={() => item.onSelect()}
                className={cn(
                  'flex min-h-touch-target sm:min-h-control cursor-pointer select-none items-center rounded-control px-3 text-sm font-medium outline-none',
                  'transition-colors duration-120 ease-standard motion-reduce:transition-none',
                  'data-[highlighted]:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                  item.tone === 'destructive' ? 'text-destructive' : 'text-foreground',
                )}
              >
                {item.label}
              </DropdownMenu.Item>
            </Fragment>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
