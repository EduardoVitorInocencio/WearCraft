import { Badge, cn } from '../ui/index.ts';
import type { GarmentViewAngle } from './domainTypes.ts';

export interface StaticGarmentPlaceholderProps {
  readonly angle: GarmentViewAngle;
  readonly garmentLabel: string;
  readonly temporaryLabel: string;
  readonly replacementLabel: string;
  readonly className?: string;
}

/**
 * Temporary, noninteractive T-shirt silhouette for P05 shell composition.
 * P06-T008 replaces this component with the real Three.js viewport.
 */
export function StaticGarmentPlaceholder({
  angle,
  garmentLabel,
  temporaryLabel,
  replacementLabel,
  className,
}: StaticGarmentPlaceholderProps) {
  const front = angle === 'front';
  const neckline = front ? 'C145 106 215 106 232 61' : 'C145 80 215 80 232 61';
  const collarSeam = front ? 'M136 69 Q180 116 224 69' : 'M136 66 Q180 88 224 66';

  return (
    <figure
      data-static-garment-placeholder
      data-view-angle={angle}
      className={cn('flex w-full max-w-80 flex-col items-center gap-3 px-3 py-4', className)}
    >
      <svg
        role="img"
        aria-label={garmentLabel}
        viewBox="0 0 360 340"
        className="h-auto w-full max-w-64"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d={`M128 61 ${neckline} L262 76 L317 103 L335 156 L288 175 L274 145 L274 290 Q274 304 260 306 L100 306 Q86 304 86 290 L86 145 L72 175 L25 156 L43 103 L98 76 Z`}
          fill="var(--swatch-ivory)"
          stroke="var(--swatch-charcoal)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d={collarSeam}
          fill="none"
          stroke="var(--swatch-charcoal)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M98 76 L86 145 M262 76 L274 145 M93 287 Q180 293 267 287"
          fill="none"
          stroke="var(--swatch-charcoal)"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <figcaption className="flex flex-col items-center gap-1.5 text-center">
        <Badge tone="neutral">{temporaryLabel}</Badge>
        <span className="text-xs text-foreground-muted">{replacementLabel}</span>
      </figcaption>
    </figure>
  );
}
