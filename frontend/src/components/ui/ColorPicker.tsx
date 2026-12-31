import { useId, useState, type FormEvent } from 'react';

import { PRIMITIVE_COLORS } from '../../styles/tokens.ts';
import { Button } from './Button.tsx';
import { cn } from './cn.ts';
import {
  formatRgb,
  hexToRgb,
  normalizeHexColor,
  parseColorInput,
  type ColorValidationErrorCode,
} from './colorValidation.ts';
import { QuickColorPalette, type ColorSwatchOption } from './QuickColorPalette.tsx';
import { Label } from './radixPrimitives.ts';

export interface ColorPickerLabels {
  readonly paletteLabel: string;
  readonly inputLabel: string;
  readonly inputPlaceholder: string;
  readonly nativePickerLabel: string;
  readonly applyLabel: string;
  readonly customColorName: string;
  readonly errors: Readonly<Record<ColorValidationErrorCode, string>>;
}

const DEFAULT_COLOR_PICKER_LABELS: ColorPickerLabels = {
  paletteLabel: 'Preset color swatches',
  inputLabel: 'HEX or RGB color',
  inputPlaceholder: '#153D32 or rgb(21, 61, 50)',
  nativePickerLabel: 'Pick custom color visually',
  applyLabel: 'Apply',
  customColorName: 'Custom color',
  errors: {
    EMPTY: 'Enter a HEX (#RRGGBB) or RGB (rgb(r, g, b)) color.',
    INVALID_FORMAT: 'Use a valid HEX (#RGB / #RRGGBB) or RGB (rgb(r, g, b)) color.',
    OUT_OF_RANGE: 'RGB channels must be whole numbers between 0 and 255.',
  },
};

export interface ColorPickerProps {
  readonly value: string;
  readonly onChange: (hex: string) => void;
  readonly swatches?: readonly ColorSwatchOption[];
  readonly targetLabel?: string;
  readonly disabled?: boolean;
  readonly labels?: Partial<ColorPickerLabels>;
  readonly className?: string;
}

/**
 * Accessible shared ColorPicker control combining preset swatches, visual color input,
 * and validated HEX/RGB text entry. Conveys color name, HEX, and RGB without color alone.
 */
export function ColorPicker({
  value,
  onChange,
  swatches = [],
  targetLabel,
  disabled = false,
  labels,
  className,
}: ColorPickerProps) {
  const inputId = useId();
  const errorId = useId();

  const mergedLabels: ColorPickerLabels = {
    ...DEFAULT_COLOR_PICKER_LABELS,
    ...labels,
    errors: {
      ...DEFAULT_COLOR_PICKER_LABELS.errors,
      ...labels?.errors,
    },
  };

  const normalizedValue = normalizeHexColor(value) ?? PRIMITIVE_COLORS.neutral.ivory;
  const currentRgb = hexToRgb(normalizedValue) ?? { r: 247, g: 243, b: 239 };

  const [draftInput, setDraftInput] = useState<string>(normalizedValue);
  const [prevSyncedValue, setPrevSyncedValue] = useState<string>(normalizedValue);
  const [errorCode, setErrorCode] = useState<ColorValidationErrorCode | null>(null);

  if (prevSyncedValue !== normalizedValue) {
    setPrevSyncedValue(normalizedValue);
    setDraftInput(normalizedValue);
    setErrorCode(null);
  }

  const matchedSwatch = swatches.find(
    (swatch) => (normalizeHexColor(swatch.hex) ?? swatch.hex.toUpperCase()) === normalizedValue,
  );
  const activeColorName = matchedSwatch ? matchedSwatch.name : mergedLabels.customColorName;

  function commitHex(nextHex: string): void {
    setDraftInput(nextHex);
    setErrorCode(null);
    onChange(nextHex);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (disabled) {
      return;
    }
    const parsed = parseColorInput(draftInput);
    if (!parsed.ok) {
      setErrorCode(parsed.code);
      return;
    }
    commitHex(parsed.hex);
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-panel border border-border bg-surface p-4 shadow-sm',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            style={{ backgroundColor: normalizedValue }}
            className="inline-block size-9 shrink-0 rounded-control border border-border shadow-sm"
          />
          <div>
            <p className="text-sm font-semibold text-foreground">{activeColorName}</p>
            <p className="font-mono text-xs text-foreground-muted">
              {normalizedValue} · {formatRgb(currentRgb)}
            </p>
          </div>
        </div>
        {targetLabel ? (
          <span className="rounded-pill border border-border bg-surface-container px-2.5 py-1 text-xs font-medium text-foreground">
            {targetLabel}
          </span>
        ) : null}
      </div>

      {swatches.length > 0 ? (
        <QuickColorPalette
          swatches={swatches}
          selectedHex={normalizedValue}
          onSelect={(hex) => commitHex(hex)}
          ariaLabel={mergedLabels.paletteLabel}
          customColorLabel={mergedLabels.customColorName}
          showReadout={false}
          disabled={disabled}
        />
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        <Label.Root htmlFor={inputId} className="text-xs font-semibold text-foreground">
          {mergedLabels.inputLabel}
        </Label.Root>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="color"
            value={normalizedValue}
            disabled={disabled}
            aria-label={mergedLabels.nativePickerLabel}
            onChange={(event) => {
              const normalized = normalizeHexColor(event.target.value);
              if (normalized) {
                commitHex(normalized);
              }
            }}
            className="h-touch-target w-touch-target sm:h-control sm:w-control shrink-0 cursor-pointer rounded-control border border-border bg-surface p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
          <input
            id={inputId}
            type="text"
            value={draftInput}
            disabled={disabled}
            placeholder={mergedLabels.inputPlaceholder}
            aria-invalid={errorCode !== null}
            aria-describedby={errorCode ? errorId : undefined}
            onChange={(event) => {
              setDraftInput(event.target.value);
              if (errorCode) {
                setErrorCode(null);
              }
            }}
            className={cn(
              'min-h-touch-target sm:min-h-control min-w-40 flex-1 rounded-control border bg-surface-low px-3 font-mono text-sm text-foreground',
              'placeholder:font-sans placeholder:text-foreground-muted',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'disabled:cursor-not-allowed disabled:opacity-50',
              errorCode ? 'border-destructive' : 'border-border',
            )}
          />
          <Button type="submit" variant="primary" size="md" disabled={disabled}>
            {mergedLabels.applyLabel}
          </Button>
        </div>
        {errorCode ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
            {mergedLabels.errors[errorCode]}
          </p>
        ) : null}
      </form>
    </div>
  );
}
