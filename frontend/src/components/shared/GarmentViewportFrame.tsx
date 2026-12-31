import type { ReactNode } from 'react';

import { Button, IconButton, SegmentedTabs, StatusBanner, cn } from '../ui/index.ts';
import { GARMENT_VIEW_ANGLES, type GarmentViewAngle } from './domainTypes.ts';

export type GarmentViewportStatus = 'ready' | 'loading' | 'error' | 'unsupported-webgl';

export interface GarmentViewportLabels {
  readonly viewportLabel: string;
  readonly angleAriaLabel: string;
  readonly frontLabel: string;
  readonly backLabel: string;
  readonly rotateLeftLabel: string;
  readonly rotateRightLabel: string;
  readonly zoomInLabel: string;
  readonly zoomOutLabel: string;
  readonly resetLabel: string;
  readonly loadingTitle: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retryLabel: string;
  readonly unsupportedTitle: string;
  readonly unsupportedDescription: string;
}

const DEFAULT_LABELS: GarmentViewportLabels = {
  viewportLabel: 'Garment viewport',
  angleAriaLabel: 'Garment view angle',
  frontLabel: 'Front',
  backLabel: 'Back',
  rotateLeftLabel: 'Rotate left',
  rotateRightLabel: 'Rotate right',
  zoomInLabel: 'Zoom in',
  zoomOutLabel: 'Zoom out',
  resetLabel: 'Reset view',
  loadingTitle: 'Loading garment',
  errorTitle: 'Garment could not be displayed',
  errorDescription: 'The viewport failed to load. Your design data is unchanged.',
  retryLabel: 'Try again',
  unsupportedTitle: 'WebGL is not supported',
  unsupportedDescription:
    'This browser cannot render the 3D garment. Try another browser or device.',
};

export interface GarmentViewportFrameProps {
  readonly status?: GarmentViewportStatus;
  readonly angle: GarmentViewAngle;
  readonly onAngleChange: (angle: GarmentViewAngle) => void;
  readonly onRotate?: (direction: 'left' | 'right') => void;
  readonly onZoom?: (direction: 'in' | 'out') => void;
  readonly onResetView?: () => void;
  readonly onRetry?: () => void;
  readonly labels?: Partial<GarmentViewportLabels>;
  /** Optional extra shell controls anchored alongside the camera toolbar. */
  readonly toolbarEnd?: ReactNode;
  /** Slot for the static placeholder (P04-T004) or the Three.js viewport (P06-T008). */
  readonly children?: ReactNode;
  readonly className?: string;
}

/**
 * WearCraft GarmentViewportFrame (Figma 11:134 / 11:142 / 18:11908).
 * Hosts the garment view and gesture-independent camera controls. It never renders
 * Three.js itself: P04-T004 supplies a static placeholder and P06-T008 the real viewport.
 */
export function GarmentViewportFrame({
  status = 'ready',
  angle,
  onAngleChange,
  onRotate,
  onZoom,
  onResetView,
  onRetry,
  labels,
  toolbarEnd,
  children,
  className,
}: GarmentViewportFrameProps) {
  const copy: GarmentViewportLabels = { ...DEFAULT_LABELS, ...labels };
  const angleLabels: Readonly<Record<GarmentViewAngle, string>> = {
    front: copy.frontLabel,
    back: copy.backLabel,
  };
  const controlsDisabled = status !== 'ready';

  return (
    <section
      aria-label={copy.viewportLabel}
      data-viewport-status={status}
      className={cn(
        'relative flex min-h-80 flex-col gap-3 overflow-hidden rounded-sheet border border-border bg-surface-low p-3',
        className,
      )}
    >
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center">
        {status === 'ready' ? (
          (children ?? null)
        ) : status === 'loading' ? (
          <StatusBanner tone="loading" title={copy.loadingTitle} />
        ) : status === 'error' ? (
          <StatusBanner
            tone="error"
            title={copy.errorTitle}
            description={copy.errorDescription}
            action={
              onRetry ? (
                <Button size="sm" variant="secondary" onClick={onRetry}>
                  {copy.retryLabel}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <StatusBanner
            tone="warning"
            title={copy.unsupportedTitle}
            description={copy.unsupportedDescription}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded-sheet border border-border bg-surface-elevated p-1.5 shadow-sm">
        <SegmentedTabs
          ariaLabel={copy.angleAriaLabel}
          value={angle}
          onValueChange={(next) => {
            const match = GARMENT_VIEW_ANGLES.find((candidate) => candidate === next);
            if (match) {
              onAngleChange(match);
            }
          }}
          items={GARMENT_VIEW_ANGLES.map((id) => ({
            id,
            label: angleLabels[id],
            disabled: controlsDisabled,
          }))}
        />

        <div role="group" aria-label={copy.viewportLabel} className="flex items-center gap-1">
          <IconButton
            aria-label={copy.rotateLeftLabel}
            variant="secondary"
            disabled={controlsDisabled || !onRotate}
            onClick={() => onRotate?.('left')}
          >
            <span>↺</span>
          </IconButton>
          <IconButton
            aria-label={copy.rotateRightLabel}
            variant="secondary"
            disabled={controlsDisabled || !onRotate}
            onClick={() => onRotate?.('right')}
          >
            <span>↻</span>
          </IconButton>
          <IconButton
            aria-label={copy.zoomOutLabel}
            variant="secondary"
            disabled={controlsDisabled || !onZoom}
            onClick={() => onZoom?.('out')}
          >
            <span>−</span>
          </IconButton>
          <IconButton
            aria-label={copy.zoomInLabel}
            variant="secondary"
            disabled={controlsDisabled || !onZoom}
            onClick={() => onZoom?.('in')}
          >
            <span>+</span>
          </IconButton>
          <Button size="sm" variant="ghost" disabled={controlsDisabled} onClick={onResetView}>
            {copy.resetLabel}
          </Button>
          {toolbarEnd}
        </div>
      </div>
    </section>
  );
}
