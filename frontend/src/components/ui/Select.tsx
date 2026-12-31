import { useId } from 'react';

import { cn } from './cn.ts';
import { Label, Select } from './radixPrimitives.ts';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectFieldProps {
  readonly id?: string;
  readonly label: string;
  readonly placeholder?: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly options: readonly SelectOption[];
  readonly helperText?: string;
  readonly errorText?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

/**
 * Accessible labeled select dropdown powered by Radix Select + Radix Label.
 */
export function SelectField({
  id,
  label,
  placeholder = 'Select an option',
  value,
  defaultValue,
  onValueChange,
  options,
  helperText,
  errorText,
  disabled = false,
  className,
}: SelectFieldProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const helperId = `${triggerId}-helper`;
  const errorId = `${triggerId}-error`;
  const describedBy = [helperText ? helperId : null, errorText ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label.Root htmlFor={triggerId} className="text-xs font-semibold text-foreground">
        {label}
      </Label.Root>

      <Select.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <Select.Trigger
          id={triggerId}
          aria-invalid={errorText ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            'inline-flex min-h-touch-target sm:min-h-control w-full items-center justify-between gap-2 rounded-control border bg-surface-low px-3 text-sm text-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'data-[placeholder]:text-foreground-muted',
            errorText ? 'border-destructive' : 'border-border',
          )}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon aria-hidden="true" className="text-foreground-muted">
            <svg viewBox="0 0 20 20" fill="none" className="size-4">
              <path
                d="m5 7.5 5 5 5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            className="z-50 max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-panel border border-border bg-surface-elevated p-1.5 text-foreground shadow-md"
          >
            <Select.Viewport className="flex flex-col gap-0.5">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'relative flex min-h-touch-target sm:min-h-control cursor-pointer select-none items-center justify-between rounded-control px-3 text-sm font-medium outline-none',
                    'data-[highlighted]:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                  )}
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator aria-hidden="true" className="text-primary">
                    <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
                      <path
                        d="M3.5 8.5 6.5 11.5 12.5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>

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
