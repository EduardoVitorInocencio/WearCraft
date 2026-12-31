import { useTranslation } from 'react-i18next';

import { Badge, Button } from '../../components/ui/index.ts';
import {
  selectGarmentRegion,
  type GarmentRegionDescriptor,
  type GarmentRegionId,
} from '../../rendering/index.ts';

export interface RegionSelectorPanelProps {
  readonly regions: readonly GarmentRegionDescriptor[];
  readonly selectedRegion: GarmentRegionId | null;
  readonly onSelectRegion: (region: GarmentRegionId | null) => void;
}

/**
 * Garment region selector panel (P07-T001, FR-GARMENT-001).
 * Lists stable business region identifiers (`body`, `collar`, `sleeves`), shows visible views
 * and active selection state, and disables absent/unsupported regions with an explicit
 * explanation rather than silently targeting another region.
 */
export function RegionSelectorPanel({
  regions,
  selectedRegion,
  onSelectRegion,
}: RegionSelectorPanelProps) {
  const { t } = useTranslation('studio');

  function handleRegionClick(regionId: GarmentRegionId): void {
    const nextRequested = selectedRegion === regionId ? null : regionId;
    const result = selectGarmentRegion(regions, nextRequested, selectedRegion);
    if (result.ok) {
      onSelectRegion(result.selectedRegion);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-foreground-muted">{t('shell.panels.select.summary')}</p>

      <div
        role="group"
        aria-label={t('shell.regionSelector.groupLabel')}
        className="flex flex-col gap-2"
      >
        {regions.map((region) => {
          const isSelected = selectedRegion === region.id;
          const label = t(`shell.regionSelector.regions.${region.id}`);
          const viewsText = region.visibleOnViews.map((view) => t(`shell.${view}`)).join(' · ');

          return (
            <div
              key={region.id}
              data-region-item={region.id}
              data-region-supported={region.supported ? 'true' : 'false'}
              className="flex flex-col gap-1 rounded-control border border-border bg-surface p-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant={isSelected ? 'primary' : 'secondary'}
                  disabled={!region.supported}
                  aria-pressed={isSelected}
                  onClick={() => handleRegionClick(region.id)}
                  className="flex-1 justify-between"
                >
                  <span>{label}</span>
                  {isSelected ? (
                    <span className="text-[11px] font-normal">
                      {t('shell.regionSelector.selectedBadge')}
                    </span>
                  ) : null}
                </Button>
                {region.supported ? (
                  <Badge tone="neutral">{viewsText}</Badge>
                ) : (
                  <Badge tone="warning">{t('shell.regionSelector.unavailableBadge')}</Badge>
                )}
              </div>

              {!region.supported ? (
                <p role="note" className="text-[11px] text-foreground-muted">
                  {region.unavailableReason ?? t('shell.regionSelector.unavailableFallback')}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {selectedRegion ? (
        <Button size="sm" variant="ghost" onClick={() => onSelectRegion(null)}>
          {t('shell.regionSelector.clearSelection')}
        </Button>
      ) : null}
    </div>
  );
}
