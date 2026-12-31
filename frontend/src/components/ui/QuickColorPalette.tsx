import { cn } from './cn.ts';
import { getContrastToneForHex, normalizeHexColor } from './colorValidation.ts';

export interface ColorSwatchOption {
  readonly id: string;
  readonly name: string;
  readonly hex: string;
}

export interface QuickColorPaletteProps {
  readonly swatches: readonly ColorSwatchOption[];
  readonly selectedHex: string;
  readonly onSelect: (hex: string, swatch: ColorSwatchOption) => void;
  readonly ariaLabel: string;
  readonly targetLabel?: string;
  readonly customColorLabel?: string;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly disabled?: boolean;
  readonly showReadout?: boolean;
  readonly className?: string;
}

/**
 * Accessible theme-independent color swatch palette.
 * Always conveys color name, HEX value, and selected checkmark/ring without relying on color alone.
 */
export function QuickColorPalette({
  swatches,
  selectedHex,
  onSelect,
  ariaLabel,
  targetLabel,
  customColorLabel = 'Custom',
  orientation = 'horizontal',
  disabled = false,
  showReadout = true,
  className,
}: QuickColorPaletteProps) {
  const normalizedSelected = normalizeHexColor(selectedHex) ?? selectedHex.toUpperCase();
  const activeSwatch = swatches.find(
    (swatch) => (normalizeHexColor(swatch.hex) ?? swatch.hex.toUpperCase()) === normalizedSelected,
  );

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {showReadout || targetLabel ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {showReadout ? (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                {activeSwatch ? activeSwatch.name : customColorLabel}
              </span>
              <span className="font-mono text-foreground-muted">{normalizedSelected}</span>
            </div>
          ) : null}
          {targetLabel ? (
            <span className="rounded-pill border border-border bg-surface-container px-2.5 py-0.5 text-xs font-medium text-foreground">
              {targetLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role="group"
        aria-label={ariaLabel}
        className={cn(
          'inline-flex gap-1 rounded-pill border border-border bg-surface p-1.5 shadow-sm',
          orientation === 'vertical' ? 'flex-col items-center' : 'flex-wrap items-center',
        )}
      >
        {swatches.map((swatch) => {
          const normalizedHex = normalizeHexColor(swatch.hex) ?? swatch.hex.toUpperCase();
          const isSelected = normalizedHex === normalizedSelected;
          const checkTone = getContrastToneForHex(normalizedHex);

          return (
            <button
              key={swatch.id}
              type="button"
              disabled={disabled}
              aria-label={`${swatch.name} (${normalizedHex})`}
              aria-pressed={isSelected}
              title={`${swatch.name} · ${normalizedHex}`}
              onClick={() => onSelect(normalizedHex, swatch)}
              className={cn(
                'inline-flex min-h-touch-target min-w-touch-target items-center justify-center rounded-pill',
                'transition-transform duration-150 ease-standard motion-reduce:transition-none',
                'hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                'disabled:pointer-events-none disabled:opacity-50',
              )}
            >
              <span
                style={{ backgroundColor: normalizedHex }}
                className={cn(
                  'inline-flex size-swatch items-center justify-center rounded-pill border',
                  isSelected
                    ? 'border-ring ring-2 ring-ring ring-offset-2 ring-offset-surface'
                    : 'border-border',
                )}
              >
                {isSelected ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={cn(
                      'size-3.5',
                      checkTone === 'light'
                        ? 'text-[var(--neutral-white)]'
                        : 'text-[var(--neutral-charcoal)]',
                    )}
                  >
                    <path
                      d="M3.5 8.5 6.5 11.5 12.5 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
