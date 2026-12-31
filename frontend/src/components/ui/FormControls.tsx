import { useId, type InputHTMLAttributes, type Ref } from 'react';

import { cn } from './cn.ts';
import { Label, Slider, Switch } from './radixPrimitives.ts';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  readonly ref?: Ref<HTMLInputElement>;
  readonly id?: string;
  readonly label: string;
  readonly helperText?: string;
  readonly errorText?: string;
  readonly containerClassName?: string;
}

/**
 * Accessible text input field paired with Radix Label, helper copy, and `role="alert"` error text.
 */
export function TextField({
  ref,
  id,
  label,
  helperText,
  errorText,
  disabled = false,
  containerClassName,
  className,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  const describedBy = [helperText ? helperId : null, errorText ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      <Label.Root htmlFor={inputId} className="text-xs font-semibold text-foreground">
        {label}
      </Label.Root>
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={errorText ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          'min-h-touch-target sm:min-h-control rounded-control border bg-surface-low px-3 text-sm text-foreground',
          'placeholder:text-foreground-muted',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          errorText ? 'border-destructive' : 'border-border',
          className,
        )}
        {...rest}
      />
      {helperText ? (
        <p id={helperId} className="text-xs text-foreground-muted">
          {helperText}
        </p>
      ) : null}
      {errorText ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}

export interface RangeSliderProps {
  readonly id?: string;
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly onValueChange: (value: number) => void;
  readonly formatValue?: (value: number) => string;
  readonly disabled?: boolean;
  readonly className?: string;
}

/**
 * Accessible range slider powered by Radix Slider with visible numeric value readout and bounds.
 */
export function RangeSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onValueChange,
  formatValue = (current) => String(current),
  disabled = false,
  className,
}: RangeSliderProps) {
  const generatedId = useId();
  const labelId = `${id ?? generatedId}-label`;
  const clampedValue = Math.min(max, Math.max(min, value));

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <Label.Root id={labelId} className="font-semibold text-foreground">
          {label}
        </Label.Root>
        <span className="font-mono font-medium text-foreground-muted">
          {formatValue(clampedValue)}
        </span>
      </div>

      <Slider.Root
        value={[clampedValue]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(values) => {
          const next = values[0];
          if (next !== undefined) {
            onValueChange(next);
          }
        }}
        className="relative flex min-h-touch-target sm:min-h-control w-full touch-none select-none items-center data-[disabled]:opacity-50"
      >
        <Slider.Track className="relative h-2 w-full grow overflow-hidden rounded-pill bg-secondary">
          <Slider.Range className="absolute h-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb
          aria-labelledby={labelId}
          className={cn(
            'block size-5 rounded-pill border-2 border-primary bg-surface shadow-sm',
            'transition-transform duration-150 ease-standard motion-reduce:transition-none',
            'hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          )}
        />
      </Slider.Root>

      <div className="flex items-center justify-between font-mono text-[11px] text-foreground-muted">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
}

export interface ToggleSwitchProps {
  readonly id?: string;
  readonly label: string;
  readonly description?: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

/**
 * Accessible toggle switch powered by Radix Switch + Radix Label with 44px touch target row.
 */
export function ToggleSwitch({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: ToggleSwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const descriptionId = `${switchId}-desc`;

  return (
    <div
      className={cn(
        'flex min-h-touch-target items-center justify-between gap-4 rounded-card border border-border bg-surface px-3 py-2',
        disabled && 'opacity-50',
        className,
      )}
    >
      <div className="flex flex-col">
        <Label.Root
          htmlFor={switchId}
          className="cursor-pointer text-sm font-semibold text-foreground"
        >
          {label}
        </Label.Root>
        {description ? (
          <p id={descriptionId} className="text-xs text-foreground-muted">
            {description}
          </p>
        ) : null}
      </div>

      <Switch.Root
        id={switchId}
        checked={checked}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        onCheckedChange={onCheckedChange}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-pill border border-border p-0.5',
          'transition-colors duration-150 ease-standard motion-reduce:transition-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          'disabled:cursor-not-allowed',
          'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=unchecked]:bg-secondary',
        )}
      >
        <Switch.Thumb
          className={cn(
            'block size-4.5 rounded-pill bg-surface shadow-sm',
            'transition-transform duration-150 ease-standard motion-reduce:transition-none',
            'data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0',
          )}
        />
      </Switch.Root>
    </div>
  );
}
