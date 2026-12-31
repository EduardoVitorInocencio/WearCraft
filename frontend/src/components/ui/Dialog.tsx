import type { ReactNode } from 'react';

import { Button, type ButtonVariant } from './Button.tsx';
import { cn } from './cn.ts';
import { IconButton } from './IconButton.tsx';
import { AlertDialog, Dialog } from './radixPrimitives.ts';

export interface ModalDialogProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly trigger?: ReactNode;
  readonly title: string;
  readonly description?: string;
  readonly closeLabel?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Accessible modal dialog powered by Radix Dialog.
 * Manages focus trap, Escape dismissal, backdrop overlay, and accessible title/description.
 */
export function ModalDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  closeLabel = 'Close dialog',
  footer,
  children,
  className,
}: ModalDialogProps) {
  return (
    <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[min(92vw,32rem)] -translate-x-1/2 -translate-y-1/2',
            'rounded-sheet border border-border bg-surface-elevated p-6 text-foreground shadow-lg',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Dialog.Title className="font-display text-lg font-bold text-foreground">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="text-sm text-foreground-muted">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close asChild>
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
            </Dialog.Close>
          </div>

          <div className="mt-4">{children}</div>

          {footer ? (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export interface ConfirmDialogProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly trigger?: ReactNode;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly confirmVariant?: Extract<ButtonVariant, 'primary' | 'destructive'>;
  readonly onConfirm: () => void;
  readonly onCancel?: () => void;
  readonly loading?: boolean;
  readonly className?: string;
}

/**
 * Accessible confirmation dialog powered by Radix AlertDialog.
 * Requires explicit user confirmation and separates destructive vs cancel actions.
 */
export function ConfirmDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel,
  confirmVariant = 'destructive',
  onConfirm,
  onCancel,
  loading = false,
  className,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger> : null}
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px]" />
        <AlertDialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2',
            'rounded-sheet border border-border bg-surface-elevated p-6 text-foreground shadow-lg',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          <AlertDialog.Title className="font-display text-lg font-bold text-foreground">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-foreground-muted">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary" disabled={loading} onClick={onCancel}>
                {cancelLabel}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant={confirmVariant} loading={loading} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
