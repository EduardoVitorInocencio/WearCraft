import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from './cn.ts';
import { Slot } from './radixPrimitives.ts';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly loading?: boolean;
  readonly loadingLabel?: string;
  readonly asChild?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary: 'border border-transparent bg-primary text-on-primary hover:bg-primary-hover shadow-sm',
  secondary: 'border border-border bg-secondary text-foreground hover:bg-surface-high shadow-sm',
  destructive:
    'border border-transparent bg-destructive text-on-destructive hover:opacity-90 shadow-sm',
  ghost: 'border border-transparent bg-transparent text-foreground hover:bg-secondary',
};

const SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: 'min-h-touch-target sm:min-h-9 px-3 text-xs',
  md: 'min-h-touch-target sm:min-h-control px-4 text-sm',
  lg: 'min-h-touch-target px-5 text-sm',
};

function LoadingSpinner() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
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

/**
 * Accessible shared Button primitive styled strictly with WearCraft design tokens.
 * Supports primary, secondary, destructive, ghost, disabled, loading, and Radix Slot composition.
 */
export function Button({
  ref,
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel,
  asChild = false,
  disabled = false,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-sans font-semibold leading-none',
    'transition-colors duration-150 ease-standard motion-reduce:transition-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-50',
    isDisabled && 'pointer-events-none opacity-50',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );

  if (asChild) {
    return (
      <Slot.Root
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={classes}
        {...rest}
      >
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classes}
      onClick={isDisabled ? undefined : onClick}
      {...rest}
    >
      {loading ? (
        <>
          <LoadingSpinner />
          {loadingLabel ? <span className="sr-only">{loadingLabel}</span> : null}
        </>
      ) : null}
      {children}
    </button>
  );
}
