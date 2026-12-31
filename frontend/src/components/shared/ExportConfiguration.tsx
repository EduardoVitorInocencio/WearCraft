import { Badge, Button, StatusBanner, SurfaceCard, cn } from '../ui/index.ts';
import { MVP_EXPORT_FORMATS, type ExportFormatId, type GarmentViewAngle } from './domainTypes.ts';

export type ExportStatus = 'idle' | 'progress' | 'success' | 'error';

export interface ExportFormatOption {
  readonly id: ExportFormatId;
  readonly name: string;
  readonly description: string;
  readonly unavailableReason?: string;
}

export interface ExportConfigurationLabels {
  readonly formatGroupLabel: string;
  readonly angleLabel: string;
  readonly materialSummaryLabel: string;
  readonly exportLabel: string;
  readonly progressTitle: string;
  readonly successTitle: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retryLabel: string;
  readonly unavailableTitle: string;
}

const DEFAULT_LABELS: ExportConfigurationLabels = {
  formatGroupLabel: 'Export format',
  angleLabel: 'View angle',
  materialSummaryLabel: 'Material summary',
  exportLabel: 'Export',
  progressTitle: 'Preparing export',
  successTitle: 'Export ready',
  errorTitle: 'Export failed',
  errorDescription: 'The file was not created. Your design is unchanged.',
  retryLabel: 'Try again',
  unavailableTitle: 'Some assets are unavailable',
};

export interface ExportConfigurationProps {
  readonly formats: readonly ExportFormatOption[];
  readonly selectedFormat: ExportFormatId;
  readonly onSelectFormat: (format: ExportFormatId) => void;
  readonly angle: GarmentViewAngle;
  readonly angleDisplay: string;
  readonly materialSummary: string;
  readonly status?: ExportStatus;
  readonly progressPercent?: number;
  readonly missingAssetNames?: readonly string[];
  readonly onExport: () => void;
  readonly labels?: Partial<ExportConfigurationLabels>;
  readonly className?: string;
}

/**
 * WearCraft ExportConfiguration (Figma 11:507, 400x486).
 * MVP exports PNG, JSON and ZIP only; Figma GLB/PDF cards are intentionally excluded.
 */
export function ExportConfiguration({
  formats,
  selectedFormat,
  onSelectFormat,
  angle,
  angleDisplay,
  materialSummary,
  status = 'idle',
  progressPercent,
  missingAssetNames = [],
  onExport,
  labels,
  className,
}: ExportConfigurationProps) {
  const copy: ExportConfigurationLabels = { ...DEFAULT_LABELS, ...labels };
  const supportedFormats = formats.filter((format) =>
    (MVP_EXPORT_FORMATS as readonly string[]).includes(format.id),
  );
  const selected = supportedFormats.find((format) => format.id === selectedFormat);
  const blocked = Boolean(selected?.unavailableReason);
  const busy = status === 'progress';

  return (
    <SurfaceCard
      as="section"
      aria-label={copy.formatGroupLabel}
      padding="lg"
      className={cn('flex max-w-lg flex-col gap-4', className)}
    >
      <div role="radiogroup" aria-label={copy.formatGroupLabel} className="flex flex-col gap-2">
        {supportedFormats.map((format) => {
          const isSelected = format.id === selectedFormat;
          return (
            <button
              key={format.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={busy}
              onClick={() => onSelectFormat(format.id)}
              className={cn(
                'flex min-h-touch-target flex-col items-start rounded-card border p-3 text-left',
                'transition-colors duration-150 ease-standard motion-reduce:transition-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'disabled:pointer-events-none disabled:opacity-50',
                isSelected
                  ? 'border-primary bg-surface-container'
                  : 'border-border bg-surface hover:bg-secondary',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">{format.name}</span>
                {isSelected ? <Badge tone="primary">✓ {format.id.toUpperCase()}</Badge> : null}
              </span>
              <span className="text-xs text-foreground-muted">{format.description}</span>
              {format.unavailableReason ? (
                <span className="mt-1 text-xs font-medium text-warning">
                  {format.unavailableReason}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="font-semibold text-foreground-muted">{copy.angleLabel}</dt>
          <dd data-angle={angle} className="mt-0.5 text-foreground">
            {angleDisplay}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground-muted">{copy.materialSummaryLabel}</dt>
          <dd className="mt-0.5 text-foreground">{materialSummary}</dd>
        </div>
      </dl>

      {missingAssetNames.length > 0 ? (
        <StatusBanner
          tone="warning"
          title={copy.unavailableTitle}
          description={missingAssetNames.join(', ')}
        />
      ) : null}

      {status === 'progress' ? (
        <StatusBanner
          tone="loading"
          title={copy.progressTitle}
          description={progressPercent === undefined ? undefined : `${progressPercent}%`}
        />
      ) : null}
      {status === 'success' ? <StatusBanner tone="success" title={copy.successTitle} /> : null}
      {status === 'error' ? (
        <StatusBanner
          tone="error"
          title={copy.errorTitle}
          description={copy.errorDescription}
          action={
            <Button size="sm" variant="secondary" onClick={onExport}>
              {copy.retryLabel}
            </Button>
          }
        />
      ) : null}

      <Button
        variant="primary"
        size="lg"
        loading={busy}
        disabled={blocked || !selected}
        onClick={onExport}
      >
        {copy.exportLabel}
      </Button>
    </SurfaceCard>
  );
}
