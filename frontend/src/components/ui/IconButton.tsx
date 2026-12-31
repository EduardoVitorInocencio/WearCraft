import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

import type { ButtonVariant } from './Button.tsx';
import { cn } from './cn.ts';

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label'
> {
  readonly ref?: Ref<HTMLButtonElement>;
  /** Required accessible name for screen readers (WCAG 2.2 AA). */
  readonly 'aria-label': string;
  readonly variant?: ButtonVariant;
  readonly shape?: 'control' | 'pill';
  readonly active?: boolean;
  readonly loading?: boolean;
  readonly children: ReactNode;
}

const ICON_VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary: 'border border-transparent bg-primary text-on-primary hover:bg-primary-hover shadow-sm',
  secondary: 'border border-border bg-surface text-foreground hover:bg-secondary shadow-sm',
  destructive:
    'border border-transparent bg-destructive text-on-destructive hover:opacity-90 shadow-sm',
  ghost: 'border border-transparent bg-transparent text-foreground hover:bg-secondary',
};

/**
 * Accessible icon-only button primitive with required `aria-label`,
 * 44px mobile touch target (`min-h-touch-target`), and visible focus ring.
 */
export function IconButton({
  ref,
  'aria-label': ariaLabel,
  variant = 'secondary',
  shape = 'pill',
  active,
  loading = false,
  disabled = false,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: IconButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      aria-pressed={active}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      className={cn(
        'inline-flex min-h-touch-target min-w-touch-target sm:min-h-control sm:min-w-control items-center justify-center',
        'transition-colors duration-150 ease-standard motion-reduce:transition-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        shape === 'pill' ? 'rounded-pill' : 'rounded-control',
        active && variant !== 'primary'
          ? 'border-primary bg-primary text-on-primary hover:bg-primary-hover'
          : ICON_VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="size-icon animate-spin motion-reduce:animate-none"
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
      ) : (
        <span aria-hidden="true" className="inline-flex size-icon items-center justify-center">
          {children}
        </span>
      )}
    </button>
  );
}
