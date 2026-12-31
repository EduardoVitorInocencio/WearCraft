import { useState } from 'react';

import {
  Badge,
  Button,
  RangeSlider,
  SegmentedTabs,
  StatusBanner,
  SurfaceCard,
  cn,
} from '../ui/index.ts';
import type { FabricMaterialId } from './domainTypes.ts';

export interface FabricOption {
  readonly id: FabricMaterialId;
  readonly name: string;
  readonly summary: string;
}

export interface PbrMaterialValues {
  readonly roughness: number;
  readonly sheen: number;
  readonly normalScale: number;
}

export interface MaterialControlsLabels {
  readonly modeAriaLabel: string;
  readonly basicTabLabel: string;
  readonly advancedTabLabel: string;
  readonly fabricGroupLabel: string;
  readonly roughnessLabel: string;
  readonly sheenLabel: string;
  readonly normalScaleLabel: string;
  readonly resetMaterialLabel: string;
  readonly regionUnavailableTitle: string;
  readonly regionUnavailableDescription: string;
  readonly validationErrorTitle: string;
}

const DEFAULT_LABELS: MaterialControlsLabels = {
  modeAriaLabel: 'Material detail level',
  basicTabLabel: 'Basic',
  advancedTabLabel: 'Advanced',
  fabricGroupLabel: 'Fabric material',
  roughnessLabel: 'Roughness',
  sheenLabel: 'Sheen',
  normalScaleLabel: 'Weave depth',
  resetMaterialLabel: 'Reset material',
  regionUnavailableTitle: 'Region unavailable on this model',
  regionUnavailableDescription:
    'The selected region is not supported by the active garment asset. Choose another region.',
  validationErrorTitle: 'Material value out of bounds',
};

export interface MaterialControlsProps {
  readonly fabrics: readonly FabricOption[];
  readonly selectedFabricId: FabricMaterialId;
  readonly pbrValues: PbrMaterialValues;
  readonly regionLabel?: string;
  readonly regionSupported?: boolean;
  readonly validationError?: string | null;
  readonly onSelectFabric: (fabricId: FabricMaterialId) => void;
  readonly onChangePbr: (next: PbrMaterialValues) => void;
  readonly onResetMaterial?: () => void;
  readonly labels?: Partial<MaterialControlsLabels>;
  readonly className?: string;
}

/**
 * WearCraft MaterialControls (Figma 11:266 / 18:8118 / 18:8141).
 * Exposes predefined MVP fabrics (Cotton, Ribbed Knit, Piqué) in Basic mode
 * and bounded PBR sliders in Advanced mode, without executing Three.js logic.
 */
export function MaterialControls({
  fabrics,
  selectedFabricId,
  pbrValues,
  regionLabel,
  regionSupported = true,
  validationError,
  onSelectFabric,
  onChangePbr,
  onResetMaterial,
  labels,
  className,
}: MaterialControlsProps) {
  const [detailMode, setDetailMode] = useState<'basic' | 'advanced'>('basic');
  const copy: MaterialControlsLabels = { ...DEFAULT_LABELS, ...labels };

  if (!regionSupported) {
    return (
      <div className={cn('flex flex-col gap-3', className)}>
        <StatusBanner
          tone="warning"
          title={copy.regionUnavailableTitle}
          description={copy.regionUnavailableDescription}
        />
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {regionLabel ? (
        <div className="flex items-center justify-between gap-2">
          <Badge tone="neutral">{regionLabel}</Badge>
          {onResetMaterial ? (
            <Button size="sm" variant="ghost" onClick={onResetMaterial}>
              {copy.resetMaterialLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      {validationError ? (
        <StatusBanner
          tone="error"
          title={copy.validationErrorTitle}
          description={validationError}
        />
      ) : null}

      <SegmentedTabs
        ariaLabel={copy.modeAriaLabel}
        value={detailMode}
        onValueChange={(next) => setDetailMode(next === 'advanced' ? 'advanced' : 'basic')}
        items={[
          {
            id: 'basic',
            label: copy.basicTabLabel,
            content: (
              <div
                role="group"
                aria-label={copy.fabricGroupLabel}
                className="grid grid-cols-3 gap-2"
              >
                {fabrics.map((fabric) => {
                  const isSelected = fabric.id === selectedFabricId;
                  return (
                    <button
                      key={fabric.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectFabric(fabric.id)}
                      className={cn(
                        'flex min-h-20 flex-col items-start justify-between rounded-card border p-2.5 text-left',
                        'transition-colors duration-150 ease-standard motion-reduce:transition-none',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isSelected
                          ? 'border-primary bg-primary text-on-primary shadow-sm'
                          : 'border-border bg-surface text-foreground hover:bg-secondary',
                      )}
                    >
                      <span className="text-xs font-semibold">{fabric.name}</span>
                      <span
                        className={cn(
                          'text-[11px] leading-snug',
                          isSelected ? 'text-on-primary/85' : 'text-foreground-muted',
                        )}
                      >
                        {fabric.summary}
                      </span>
                    </button>
                  );
                })}
              </div>
            ),
          },
          {
            id: 'advanced',
            label: copy.advancedTabLabel,
            content: (
              <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-4">
                <RangeSlider
                  label={copy.roughnessLabel}
                  value={pbrValues.roughness}
                  min={0}
                  max={1}
                  step={0.05}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(roughness) => onChangePbr({ ...pbrValues, roughness })}
                />
                <RangeSlider
                  label={copy.sheenLabel}
                  value={pbrValues.sheen}
                  min={0}
                  max={1}
                  step={0.05}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(sheen) => onChangePbr({ ...pbrValues, sheen })}
                />
                <RangeSlider
                  label={copy.normalScaleLabel}
                  value={pbrValues.normalScale}
                  min={0}
                  max={2}
                  step={0.1}
                  formatValue={(v) => v.toFixed(1)}
                  onValueChange={(normalScale) => onChangePbr({ ...pbrValues, normalScale })}
                />
              </SurfaceCard>
            ),
          },
        ]}
      />
    </div>
  );
}
