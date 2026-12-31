import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, cn } from '../../components/ui/index.ts';
import type { GarmentRegionDescriptor } from '../../rendering/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import type { GarmentRegionId as ApiGarmentRegionId } from '../../types/api.ts';
import {
  getAvailableMaterials,
  resolveEffectiveRegionMaterials,
  type CatalogMaterialId,
  type FabricWeaveKind,
} from './materialCatalog.ts';

export type MaterialEditTarget = 'base' | ApiGarmentRegionId;

export interface MaterialCatalogPanelProps {
  readonly regions: readonly GarmentRegionDescriptor[];
  readonly selectedRegion: ApiGarmentRegionId | null;
  readonly onSelectRegion: (region: ApiGarmentRegionId | null) => void;
}

const WEAVE_PREVIEW_STYLES: Readonly<Record<FabricWeaveKind, string>> = {
  jersey:
    'repeating-linear-gradient(135deg, rgba(28,28,25,0.08) 0px, rgba(28,28,25,0.08) 2px, transparent 2px, transparent 5px)',
  ribbed:
    'repeating-linear-gradient(90deg, rgba(28,28,25,0.18) 0px, rgba(28,28,25,0.18) 2px, transparent 2px, transparent 6px)',
  pique:
    'radial-gradient(circle at 2px 2px, rgba(28,28,25,0.22) 1px, transparent 0), radial-gradient(circle at 6px 6px, rgba(28,28,25,0.14) 1px, transparent 0)',
};

/**
 * Fabric material catalog panel (`P07-T003`, `FR-MATERIAL-001`).
 * Exposes predefined MVP fabrics (Cotton, Ribbed knit, Piqué) with weave previews,
 * per-region or base application, and reset controls via `set_material` / `reset_material`.
 */
export function MaterialCatalogPanel({
  regions,
  selectedRegion,
  onSelectRegion,
}: MaterialCatalogPanelProps) {
  const { t } = useTranslation('studio');
  const materials = useStudioSessionStore((state) => state.materials);
  const applyMaterialAction = useStudioSessionStore((state) => state.applyMaterialAction);
  const applyBaseMaterial = useStudioSessionStore((state) => state.applyBaseMaterial);

  const [explicitTarget, setExplicitTarget] = useState<MaterialEditTarget>('base');
  const activeTarget: MaterialEditTarget = selectedRegion ?? explicitTarget;

  const supportedApiRegions = regions
    .filter(
      (entry): entry is GarmentRegionDescriptor & { readonly id: ApiGarmentRegionId } =>
        entry.supported && (entry.id === 'body' || entry.id === 'collar' || entry.id === 'sleeves'),
    )
    .map((entry) => entry.id);

  const effectiveMaterials = resolveEffectiveRegionMaterials(materials);
  const activeMaterialId: CatalogMaterialId =
    activeTarget === 'base' ? materials.baseMaterialId : effectiveMaterials[activeTarget];

  const catalog = getAvailableMaterials();

  function handleTargetChange(next: MaterialEditTarget): void {
    setExplicitTarget(next);
    if (next === 'base') {
      onSelectRegion(null);
    } else {
      onSelectRegion(next);
    }
  }

  function handleSelectMaterial(materialId: CatalogMaterialId): void {
    if (activeTarget === 'base') {
      applyBaseMaterial(materialId);
      return;
    }
    applyMaterialAction(
      { type: 'set_material', region: activeTarget, materialId },
      supportedApiRegions,
    );
  }

  function handleResetCurrent(): void {
    if (activeTarget === 'base') {
      applyMaterialAction({ type: 'reset_material', region: 'all' }, supportedApiRegions);
      return;
    }
    applyMaterialAction({ type: 'reset_material', region: activeTarget }, supportedApiRegions);
  }

  function handleResetAll(): void {
    applyMaterialAction({ type: 'reset_material', region: 'all' }, supportedApiRegions);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-foreground-muted">{t('shell.panels.materials.summary')}</p>

      <div
        role="group"
        aria-label={t('shell.materialPanel.targetGroupLabel')}
        className="grid grid-cols-2 gap-1.5"
      >
        <Button
          size="sm"
          variant={activeTarget === 'base' ? 'primary' : 'secondary'}
          aria-pressed={activeTarget === 'base'}
          onClick={() => handleTargetChange('base')}
        >
          {t('shell.materialPanel.targets.base')}
        </Button>
        {regions.map((region) => {
          if (region.id !== 'body' && region.id !== 'collar' && region.id !== 'sleeves') {
            return null;
          }
          const regionId = region.id;
          const isSelected = activeTarget === regionId;
          return (
            <Button
              key={regionId}
              size="sm"
              variant={isSelected ? 'primary' : 'secondary'}
              disabled={!region.supported}
              aria-pressed={isSelected}
              onClick={() => handleTargetChange(regionId)}
            >
              {t(`shell.regionSelector.regions.${regionId}`)}
            </Button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label={t('shell.materialPanel.catalogGroupLabel')}
        className="flex flex-col gap-2"
      >
        {catalog.map((entry) => {
          const isSelected = activeMaterialId === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={isSelected}
              data-material-option={entry.id}
              onClick={() => handleSelectMaterial(entry.id)}
              className={cn(
                'flex items-center gap-3 rounded-card border p-2.5 text-left transition-colors duration-150 ease-standard motion-reduce:transition-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isSelected
                  ? 'border-primary bg-primary text-on-primary shadow-sm'
                  : 'border-border bg-surface text-foreground hover:bg-surface-container',
              )}
            >
              <span
                aria-hidden="true"
                className="size-10 shrink-0 rounded-control border border-border bg-surface-container"
                style={{
                  backgroundImage: WEAVE_PREVIEW_STYLES[entry.weaveKind],
                  backgroundSize: entry.weaveKind === 'pique' ? '8px 8px' : undefined,
                }}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-xs font-semibold">
                  {t(`shell.materialPanel.fabrics.${entry.slug}.name`)}
                </span>
                <span
                  className={cn(
                    'text-[11px] leading-snug',
                    isSelected ? 'text-on-primary/85' : 'text-foreground-muted',
                  )}
                >
                  {t(`shell.materialPanel.fabrics.${entry.slug}.summary`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button size="sm" variant="secondary" onClick={handleResetCurrent} className="flex-1">
          {activeTarget === 'base'
            ? t('shell.materialPanel.resetAll')
            : t('shell.materialPanel.resetRegion')}
        </Button>
        {activeTarget !== 'base' ? (
          <Button size="sm" variant="ghost" onClick={handleResetAll}>
            {t('shell.materialPanel.resetAll')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
