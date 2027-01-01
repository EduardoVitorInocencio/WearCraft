import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, SurfaceCard } from '../../components/ui/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import {
  RESETTABLE_PROPERTIES,
  type GarmentRegionId,
  type ResettableProperty,
} from '../../types/api.ts';
import { COLOR_CUSTOMIZATION_REGIONS } from './colorCustomization.ts';

export interface ResetCustomizationPanelProps {
  readonly selectedRegion?: GarmentRegionId | null;
}

/**
 * UI-only design reset panel (`P07-T010`, `FR-DESIGN-001`).
 * Exposes undoable full-design reset (with inline confirmation), per-region reset, and
 * per-property reset routed through the centralized design action executor.
 */
export function ResetCustomizationPanel({ selectedRegion = null }: ResetCustomizationPanelProps) {
  const { t } = useTranslation('studio');
  const resetDesign = useStudioSessionStore((state) => state.resetDesign);
  const resetRegion = useStudioSessionStore((state) => state.resetRegion);
  const resetProperty = useStudioSessionStore((state) => state.resetProperty);

  const [targetRegion, setTargetRegion] = useState<GarmentRegionId>(selectedRegion ?? 'body');
  const [confirmingFullReset, setConfirmingFullReset] = useState(false);

  const activeRegion: GarmentRegionId = selectedRegion ?? targetRegion;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-foreground-muted">{t('shell.panels.reset.summary')}</p>

      {/* Target region selector for region & property resets */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.resetPanel.regionTargetLabel')}
        </span>
        <div
          role="group"
          aria-label={t('shell.resetPanel.regionTargetLabel')}
          className="grid grid-cols-3 gap-1.5"
        >
          {COLOR_CUSTOMIZATION_REGIONS.map((regionId) => (
            <Button
              key={regionId}
              size="sm"
              variant={activeRegion === regionId ? 'primary' : 'secondary'}
              aria-pressed={activeRegion === regionId}
              onClick={() => setTargetRegion(regionId)}
            >
              {t(`shell.regionSelector.regions.${regionId}`)}
            </Button>
          ))}
        </div>
      </div>

      {/* Reset single region */}
      <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.resetPanel.resetRegionTitle')}
        </span>
        <Button size="sm" variant="secondary" onClick={() => resetRegion(activeRegion)}>
          {t('shell.resetPanel.resetRegionAction', {
            region: t(`shell.regionSelector.regions.${activeRegion}`),
          })}
        </Button>
      </SurfaceCard>

      {/* Reset single property on active region */}
      <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.resetPanel.resetPropertyTitle')}
        </span>
        <div
          role="group"
          aria-label={t('shell.resetPanel.resetPropertyTitle')}
          className="grid grid-cols-2 gap-1.5"
        >
          {RESETTABLE_PROPERTIES.map((prop: ResettableProperty) => (
            <Button
              key={prop}
              size="sm"
              variant="secondary"
              onClick={() => resetProperty(activeRegion, prop)}
            >
              {t(`shell.resetPanel.properties.${prop}`)}
            </Button>
          ))}
        </div>
      </SurfaceCard>

      {/* Full design reset with inline confirmation */}
      <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.resetPanel.fullResetTitle')}
        </span>
        {confirmingFullReset ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-foreground-muted">
              {t('shell.resetPanel.fullResetConfirmPrompt')}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  resetDesign();
                  setConfirmingFullReset(false);
                }}
              >
                {t('shell.resetPanel.confirmFullReset')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirmingFullReset(false)}>
                {t('shell.resetPanel.cancelFullReset')}
              </Button>
            </div>
          </div>
        ) : (
          <Button size="sm" variant="destructive" onClick={() => setConfirmingFullReset(true)}>
            {t('shell.resetPanel.fullResetAction')}
          </Button>
        )}
      </SurfaceCard>
    </div>
  );
}
