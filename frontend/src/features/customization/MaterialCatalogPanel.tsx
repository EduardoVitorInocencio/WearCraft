import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Badge,
  Button,
  RangeSlider,
  SegmentedTabs,
  SurfaceCard,
  cn,
} from '../../components/ui/index.ts';
import type { GarmentRegionDescriptor } from '../../rendering/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import {
  TEXTURE_TYPES,
  type GarmentRegionId as ApiGarmentRegionId,
  type MaterialPropertiesInput,
  type TextureType,
} from '../../types/api.ts';
import {
  getAvailableMaterials,
  resolveEffectiveRegionMaterials,
  type CatalogMaterialId,
  type FabricWeaveKind,
} from './materialCatalog.ts';
import { PBR_PROPERTY_SPECS, resolveEffectiveRegionPbr } from './pbrCustomization.ts';
import {
  PHYSICAL_TEXTURE_ASSETS,
  TEXTURE_NORMAL_SCALE_BOUNDS,
  TEXTURE_REPEAT_BOUNDS,
  TEXTURE_SCALE_BOUNDS,
} from './textureCustomization.ts';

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
 * Fabric material catalog + Basic/Advanced PBR inspector (`P07-T003`, `P07-T004`).
 * Basic mode selects predefined catalog fabrics (Cotton, Ribbed knit, Piqué).
 * Advanced mode edits bounded PBR properties (`roughness`, `metalness`, `normalScale`, `opacity`)
 * via `set_material_properties` and explicitly disables unsupported `transmission`.
 */
export function MaterialCatalogPanel({
  regions,
  selectedRegion,
  onSelectRegion,
}: MaterialCatalogPanelProps) {
  const { t } = useTranslation('studio');
  const materials = useStudioSessionStore((state) => state.materials);
  const pbrOverrides = useStudioSessionStore((state) => state.pbrOverrides);
  const textures = useStudioSessionStore((state) => state.textures);
  const applyMaterialAction = useStudioSessionStore((state) => state.applyMaterialAction);
  const applyBaseMaterial = useStudioSessionStore((state) => state.applyBaseMaterial);
  const applyMaterialPropertiesAction = useStudioSessionStore(
    (state) => state.applyMaterialPropertiesAction,
  );
  const applyTextureAction = useStudioSessionStore((state) => state.applyTextureAction);

  const [explicitTarget, setExplicitTarget] = useState<MaterialEditTarget>('base');
  const [detailTab, setDetailTab] = useState<'basic' | 'advanced' | 'textures'>('basic');
  const [textureChannel, setTextureChannel] = useState<TextureType>('normal');
  const activeTarget: MaterialEditTarget = selectedRegion ?? explicitTarget;

  const supportedApiRegions = regions
    .filter(
      (entry): entry is GarmentRegionDescriptor & { readonly id: ApiGarmentRegionId } =>
        entry.supported && (entry.id === 'body' || entry.id === 'collar' || entry.id === 'sleeves'),
    )
    .map((entry) => entry.id);

  const effectiveMaterials = resolveEffectiveRegionMaterials(materials);
  const effectivePbr = resolveEffectiveRegionPbr(materials, pbrOverrides);

  const activeMaterialId: CatalogMaterialId =
    activeTarget === 'base' ? materials.baseMaterialId : effectiveMaterials[activeTarget];
  const activePbr = activeTarget === 'base' ? effectivePbr.body : effectivePbr[activeTarget];
  const activeTextureRegion: ApiGarmentRegionId = activeTarget === 'base' ? 'body' : activeTarget;
  const activeRegionTextures = textures[activeTextureRegion];
  const activeTextureSlot = activeRegionTextures?.[textureChannel];
  const activeNormalScale = activeRegionTextures?.normalScale ?? activePbr.normalScale;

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

  function handleChangePbr(patch: MaterialPropertiesInput): void {
    const targetRegions: readonly ApiGarmentRegionId[] =
      activeTarget === 'base' ? supportedApiRegions : [activeTarget];
    for (const region of targetRegions) {
      applyMaterialPropertiesAction(
        { type: 'set_material_properties', region, properties: patch },
        supportedApiRegions,
      );
    }
  }

  function resolveTargetRegions(): readonly ApiGarmentRegionId[] {
    return activeTarget === 'base' ? supportedApiRegions : [activeTarget];
  }

  function handleSelectPhysicalTexture(assetId: string): void {
    for (const region of resolveTargetRegions()) {
      applyTextureAction(
        { type: 'set_texture', region, textureType: textureChannel, assetId },
        supportedApiRegions,
      );
    }
  }

  function handleTextureScaleChange(scale: number): void {
    for (const region of resolveTargetRegions()) {
      applyTextureAction(
        { type: 'set_texture_scale', region, textureType: textureChannel, scale },
        supportedApiRegions,
      );
    }
  }

  function handleTextureRepeatChange(axis: 'u' | 'v', value: number): void {
    const currentRepeat = activeTextureSlot?.repeat ?? { u: 1, v: 1 };
    const nextRepeat =
      axis === 'u' ? { u: value, v: currentRepeat.v } : { u: currentRepeat.u, v: value };
    for (const region of resolveTargetRegions()) {
      applyTextureAction(
        { type: 'set_texture_repeat', region, textureType: textureChannel, repeat: nextRepeat },
        supportedApiRegions,
      );
    }
  }

  function handleTextureNormalScaleChange(scale: number): void {
    for (const region of resolveTargetRegions()) {
      applyTextureAction({ type: 'set_normal_scale', region, scale }, supportedApiRegions);
    }
  }

  function handleRemoveTexture(): void {
    for (const region of resolveTargetRegions()) {
      applyTextureAction(
        { type: 'remove_texture', region, textureType: textureChannel },
        supportedApiRegions,
      );
    }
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

      <SegmentedTabs
        ariaLabel={t('shell.materialPanel.modeAriaLabel')}
        value={detailTab}
        onValueChange={(next) =>
          setDetailTab(
            next === 'advanced' ? 'advanced' : next === 'textures' ? 'textures' : 'basic',
          )
        }
        items={[
          {
            id: 'basic',
            label: t('shell.materialPanel.basicTab'),
            content: (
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
            ),
          },
          {
            id: 'advanced',
            label: t('shell.materialPanel.advancedTab'),
            content: (
              <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-3">
                <RangeSlider
                  label={t('shell.materialPanel.pbr.roughness')}
                  value={activePbr.roughness}
                  min={PBR_PROPERTY_SPECS.roughness.min}
                  max={PBR_PROPERTY_SPECS.roughness.max}
                  step={PBR_PROPERTY_SPECS.roughness.step}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(roughness) => handleChangePbr({ roughness })}
                />
                <RangeSlider
                  label={t('shell.materialPanel.pbr.metalness')}
                  value={activePbr.metalness}
                  min={PBR_PROPERTY_SPECS.metalness.min}
                  max={PBR_PROPERTY_SPECS.metalness.max}
                  step={PBR_PROPERTY_SPECS.metalness.step}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(metalness) => handleChangePbr({ metalness })}
                />
                <RangeSlider
                  label={t('shell.materialPanel.pbr.normalScale')}
                  value={activePbr.normalScale}
                  min={PBR_PROPERTY_SPECS.normalScale.min}
                  max={PBR_PROPERTY_SPECS.normalScale.max}
                  step={PBR_PROPERTY_SPECS.normalScale.step}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(normalScale) => handleChangePbr({ normalScale })}
                />
                <RangeSlider
                  label={t('shell.materialPanel.pbr.opacity')}
                  value={activePbr.opacity}
                  min={PBR_PROPERTY_SPECS.opacity.min}
                  max={PBR_PROPERTY_SPECS.opacity.max}
                  step={PBR_PROPERTY_SPECS.opacity.step}
                  formatValue={(v) => v.toFixed(2)}
                  onValueChange={(opacity) => handleChangePbr({ opacity })}
                />
                <div
                  data-pbr-unsupported="transmission"
                  className="flex flex-col gap-1 rounded-control border border-border bg-surface p-2 opacity-75"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground-muted">
                      {t('shell.materialPanel.pbr.transmission')}
                    </span>
                    <Badge tone="warning">{t('shell.materialPanel.pbr.unsupportedBadge')}</Badge>
                  </div>
                  <p className="text-[11px] text-foreground-muted">
                    {t('shell.materialPanel.pbr.transmissionUnsupported')}
                  </p>
                </div>
              </SurfaceCard>
            ),
          },
          {
            id: 'textures',
            label: t('shell.materialPanel.texturesTab'),
            content: (
              <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-3">
                <div
                  role="group"
                  aria-label={t('shell.materialPanel.textures.channelGroupLabel')}
                  className="grid grid-cols-3 gap-1"
                >
                  {TEXTURE_TYPES.map((channel) => (
                    <Button
                      key={channel}
                      size="sm"
                      variant={textureChannel === channel ? 'primary' : 'secondary'}
                      aria-pressed={textureChannel === channel}
                      onClick={() => setTextureChannel(channel)}
                    >
                      {t(`shell.materialPanel.textures.channels.${channel}`)}
                    </Button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label={t('shell.materialPanel.textures.assetGroupLabel')}
                  className="grid grid-cols-2 gap-1.5"
                >
                  {PHYSICAL_TEXTURE_ASSETS.map((asset) => {
                    const isSelected = activeTextureSlot?.assetId === asset.id;
                    return (
                      <Button
                        key={asset.id}
                        size="sm"
                        variant={isSelected ? 'primary' : 'secondary'}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectPhysicalTexture(asset.id)}
                      >
                        {t(`shell.materialPanel.textures.assets.${asset.kind}`)}
                      </Button>
                    );
                  })}
                </div>

                {activeTextureSlot ? (
                  <>
                    <RangeSlider
                      label={t('shell.materialPanel.textures.scale')}
                      value={activeTextureSlot.scale}
                      min={TEXTURE_SCALE_BOUNDS.min}
                      max={TEXTURE_SCALE_BOUNDS.max}
                      step={TEXTURE_SCALE_BOUNDS.step}
                      formatValue={(v) => `${v.toFixed(2)}×`}
                      onValueChange={handleTextureScaleChange}
                    />
                    <RangeSlider
                      label={t('shell.materialPanel.textures.repeatU')}
                      value={activeTextureSlot.repeat.u}
                      min={TEXTURE_REPEAT_BOUNDS.min}
                      max={TEXTURE_REPEAT_BOUNDS.max}
                      step={TEXTURE_REPEAT_BOUNDS.step}
                      formatValue={(v) => v.toFixed(2)}
                      onValueChange={(val) => handleTextureRepeatChange('u', val)}
                    />
                    <RangeSlider
                      label={t('shell.materialPanel.textures.repeatV')}
                      value={activeTextureSlot.repeat.v}
                      min={TEXTURE_REPEAT_BOUNDS.min}
                      max={TEXTURE_REPEAT_BOUNDS.max}
                      step={TEXTURE_REPEAT_BOUNDS.step}
                      formatValue={(v) => v.toFixed(2)}
                      onValueChange={(val) => handleTextureRepeatChange('v', val)}
                    />
                    <Button size="sm" variant="ghost" onClick={handleRemoveTexture}>
                      {t('shell.materialPanel.textures.remove')}
                    </Button>
                  </>
                ) : (
                  <p className="text-[11px] text-foreground-muted">
                    {t('shell.materialPanel.textures.emptyHint')}
                  </p>
                )}

                <RangeSlider
                  label={t('shell.materialPanel.textures.normalIntensity')}
                  value={activeNormalScale}
                  min={TEXTURE_NORMAL_SCALE_BOUNDS.min}
                  max={TEXTURE_NORMAL_SCALE_BOUNDS.max}
                  step={TEXTURE_NORMAL_SCALE_BOUNDS.step}
                  formatValue={(v) => v.toFixed(1)}
                  onValueChange={handleTextureNormalScaleChange}
                />
              </SurfaceCard>
            ),
          },
        ]}
      />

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
