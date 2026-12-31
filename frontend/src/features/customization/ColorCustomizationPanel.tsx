import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, ColorPicker, type ColorSwatchOption } from '../../components/ui/index.ts';
import { getColorPickerLabels } from '../../i18n/index.ts';
import type { GarmentRegionDescriptor } from '../../rendering/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import type { GarmentRegionId as ApiGarmentRegionId } from '../../types/api.ts';
import {
  PREDEFINED_GARMENT_COLOR_PALETTE,
  resolveEffectiveRegionColors,
} from './colorCustomization.ts';

export type ColorEditTarget = 'base' | ApiGarmentRegionId;

export interface ColorCustomizationPanelProps {
  readonly regions: readonly GarmentRegionDescriptor[];
  readonly selectedRegion: ApiGarmentRegionId | null;
  readonly onSelectRegion: (region: ApiGarmentRegionId | null) => void;
}

/**
 * Base and region color customization panel (`P07-T002`, `FR-COLOR-001`).
 * Connects the accessible shared `ColorPicker` (predefined token palette, visual picker,
 * validated HEX/RGB input) and reset controls to `useStudioSessionStore` via `set_color` /
 * `reset_color` actions.
 */
export function ColorCustomizationPanel({
  regions,
  selectedRegion,
  onSelectRegion,
}: ColorCustomizationPanelProps) {
  const { t } = useTranslation('studio');
  const { t: tCommon } = useTranslation('common');
  const colors = useStudioSessionStore((state) => state.colors);
  const applyColorAction = useStudioSessionStore((state) => state.applyColorAction);
  const applyBaseColor = useStudioSessionStore((state) => state.applyBaseColor);

  const [explicitTarget, setExplicitTarget] = useState<ColorEditTarget>('base');
  const activeTarget: ColorEditTarget = selectedRegion ?? explicitTarget;

  const supportedApiRegions = regions
    .filter(
      (entry): entry is GarmentRegionDescriptor & { readonly id: ApiGarmentRegionId } =>
        entry.supported && (entry.id === 'body' || entry.id === 'collar' || entry.id === 'sleeves'),
    )
    .map((entry) => entry.id);

  const effectiveColors = resolveEffectiveRegionColors(colors);
  const currentHex = activeTarget === 'base' ? colors.baseColor : effectiveColors[activeTarget];

  const swatches: readonly ColorSwatchOption[] = PREDEFINED_GARMENT_COLOR_PALETTE.map((swatch) => ({
    id: swatch.id,
    name: t(`shell.colorPanel.swatches.${swatch.id}`),
    hex: swatch.hex,
  }));

  function handleTargetChange(next: ColorEditTarget): void {
    setExplicitTarget(next);
    if (next === 'base') {
      onSelectRegion(null);
    } else {
      onSelectRegion(next);
    }
  }

  function handleColorChange(nextHex: string): void {
    if (activeTarget === 'base') {
      applyBaseColor(nextHex);
      return;
    }
    applyColorAction(
      { type: 'set_color', region: activeTarget, color: nextHex },
      supportedApiRegions,
    );
  }

  function handleResetCurrent(): void {
    if (activeTarget === 'base') {
      applyColorAction({ type: 'reset_color', region: 'all' }, supportedApiRegions);
      return;
    }
    applyColorAction({ type: 'reset_color', region: activeTarget }, supportedApiRegions);
  }

  function handleResetAll(): void {
    applyColorAction({ type: 'reset_color', region: 'all' }, supportedApiRegions);
  }

  const targetLabel =
    activeTarget === 'base'
      ? t('shell.colorPanel.targets.base')
      : t(`shell.regionSelector.regions.${activeTarget}`);

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label={t('shell.colorPanel.targetGroupLabel')}
        className="grid grid-cols-2 gap-1.5"
      >
        <Button
          size="sm"
          variant={activeTarget === 'base' ? 'primary' : 'secondary'}
          aria-pressed={activeTarget === 'base'}
          onClick={() => handleTargetChange('base')}
        >
          {t('shell.colorPanel.targets.base')}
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

      <ColorPicker
        value={currentHex}
        onChange={handleColorChange}
        swatches={swatches}
        targetLabel={targetLabel}
        labels={getColorPickerLabels(tCommon)}
        className="border-0 p-0 shadow-none"
      />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button size="sm" variant="secondary" onClick={handleResetCurrent} className="flex-1">
          {activeTarget === 'base'
            ? t('shell.colorPanel.resetAll')
            : t('shell.colorPanel.resetRegion')}
        </Button>
        {activeTarget !== 'base' ? (
          <Button size="sm" variant="ghost" onClick={handleResetAll}>
            {t('shell.colorPanel.resetAll')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
