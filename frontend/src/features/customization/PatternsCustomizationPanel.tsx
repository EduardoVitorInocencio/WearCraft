import { useId, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, RangeSlider, StatusBanner, SurfaceCard, cn } from '../../components/ui/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import {
  CATALOG_PATTERN_ASSETS,
  PATTERN_REPEAT_BOUNDS,
  PATTERN_ROTATION_BOUNDS,
  PATTERN_SCALE_BOUNDS,
  readUploadedPatternFile,
  type PatternAssetRecord,
} from './patternCustomization.ts';

export interface PatternsCustomizationPanelProps {
  readonly onOpenAssistant?: () => void;
}

/**
 * Full-surface pattern customization panel (`P07-T007`, `FR-PATTERN-001`).
 * Supports predefined seamless pattern selection, custom pattern image upload with preview,
 * repeat U/V, scale, rotation, replacement, removal, and an AI assistant entry point.
 * Kept strictly separate from localized decals (`PrintsCustomizationPanel`).
 */
export function PatternsCustomizationPanel({ onOpenAssistant }: PatternsCustomizationPanelProps) {
  const { t } = useTranslation('studio');
  const uploadInputId = useId();
  const pattern = useStudioSessionStore((state) => state.pattern);
  const uploadedPatternAssets = useStudioSessionStore((state) => state.uploadedPatternAssets);
  const registerUploadedPatternAsset = useStudioSessionStore(
    (state) => state.registerUploadedPatternAsset,
  );
  const applyPatternAction = useStudioSessionStore((state) => state.applyPatternAction);
  const cleanupOrphanPatternAssets = useStudioSessionStore(
    (state) => state.cleanupOrphanPatternAssets,
  );

  const [pendingUpload, setPendingUpload] = useState<PatternAssetRecord | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const allAssets: readonly PatternAssetRecord[] = [
    ...CATALOG_PATTERN_ASSETS,
    ...uploadedPatternAssets,
  ];
  const activeAsset = pattern ? (allAssets.find((a) => a.id === pattern.assetId) ?? null) : null;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const result = await readUploadedPatternFile(file);
    if (!result.ok) {
      setUploadError(result.message);
      setPendingUpload(null);
      return;
    }

    setUploadError(null);
    registerUploadedPatternAsset(result.asset);
    setPendingUpload(result.asset);
  }

  function handleSelectPattern(assetId: string): void {
    applyPatternAction({ type: 'set_pattern', assetId });
    cleanupOrphanPatternAssets();
  }

  function handleRemovePattern(): void {
    applyPatternAction({ type: 'remove_pattern' });
    cleanupOrphanPatternAssets();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-foreground-muted">{t('shell.panels.patterns.summary')}</p>

      {/* Predefined seamless pattern catalog */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.patternPanel.catalogTitle')}
        </span>
        <div
          role="group"
          aria-label={t('shell.patternPanel.catalogTitle')}
          className="grid grid-cols-3 gap-1.5"
        >
          {CATALOG_PATTERN_ASSETS.map((asset) => {
            const isSelected = pattern?.assetId === asset.id;
            const label = asset.labelKey ? t(asset.labelKey) : asset.name;
            return (
              <button
                key={asset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectPattern(asset.id)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-control border p-2 text-center transition-colors duration-150 ease-standard',
                  isSelected
                    ? 'border-primary bg-surface-container'
                    : 'border-border bg-surface hover:bg-surface-container',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                )}
              >
                <img
                  src={asset.dataUrl}
                  alt=""
                  aria-hidden="true"
                  className="size-9 rounded-xs border border-border/60 object-cover"
                />
                <span className="truncate text-[11px] font-medium text-foreground">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom pattern image upload + preview */}
      <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-2">
        <label htmlFor={uploadInputId} className="text-xs font-semibold text-foreground">
          {t('shell.patternPanel.uploadLabel')}
        </label>
        <input
          id={uploadInputId}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            void handleFileChange(e);
          }}
          className="block w-full text-xs text-foreground-muted file:mr-2 file:rounded-control file:border file:border-border file:bg-surface file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-foreground hover:file:bg-surface-container"
        />
        <p className="text-[11px] text-foreground-muted">{t('shell.patternPanel.uploadHint')}</p>

        {uploadError ? (
          <StatusBanner
            tone="error"
            title={t('shell.patternPanel.uploadErrorTitle')}
            description={uploadError}
          />
        ) : null}

        {pendingUpload ? (
          <div className="flex items-center gap-2 rounded-control border border-border bg-surface p-2">
            <img
              src={pendingUpload.dataUrl}
              alt={pendingUpload.name}
              className="size-10 rounded-xs object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-xs font-medium text-foreground">
                {pendingUpload.name}
              </span>
              <Button
                size="sm"
                variant="primary"
                onClick={() => handleSelectPattern(pendingUpload.id)}
              >
                {pattern
                  ? t('shell.patternPanel.replacePattern')
                  : t('shell.patternPanel.applyUpload')}
              </Button>
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      {/* AI Pattern Generation CTA */}
      {onOpenAssistant ? (
        <Button
          size="sm"
          variant="secondary"
          onClick={onOpenAssistant}
          className="w-full justify-center gap-1.5"
        >
          <span className="text-ai-accent" aria-hidden="true">
            ✦
          </span>
          <span>{t('shell.patternPanel.createWithAi')}</span>
        </Button>
      ) : null}

      {/* Active pattern UV transform controls */}
      {pattern ? (
        <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-foreground">
              {activeAsset?.labelKey
                ? t(activeAsset.labelKey)
                : (activeAsset?.name ?? pattern.assetId)}
            </span>
            <Button size="sm" variant="ghost" onClick={handleRemovePattern}>
              {t('shell.patternPanel.remove')}
            </Button>
          </div>

          <RangeSlider
            label={t('shell.patternPanel.repeatU')}
            value={pattern.repeat.u}
            min={PATTERN_REPEAT_BOUNDS.min}
            max={PATTERN_REPEAT_BOUNDS.max}
            step={PATTERN_REPEAT_BOUNDS.step}
            formatValue={(v) => `${v.toFixed(2)}×`}
            onValueChange={(u) =>
              applyPatternAction({
                type: 'set_pattern_repeat',
                repeat: { u, v: pattern.repeat.v },
              })
            }
          />
          <RangeSlider
            label={t('shell.patternPanel.repeatV')}
            value={pattern.repeat.v}
            min={PATTERN_REPEAT_BOUNDS.min}
            max={PATTERN_REPEAT_BOUNDS.max}
            step={PATTERN_REPEAT_BOUNDS.step}
            formatValue={(v) => `${v.toFixed(2)}×`}
            onValueChange={(v) =>
              applyPatternAction({
                type: 'set_pattern_repeat',
                repeat: { u: pattern.repeat.u, v },
              })
            }
          />
          <RangeSlider
            label={t('shell.patternPanel.scale')}
            value={pattern.scale}
            min={PATTERN_SCALE_BOUNDS.min}
            max={PATTERN_SCALE_BOUNDS.max}
            step={PATTERN_SCALE_BOUNDS.step}
            formatValue={(v) => `${v.toFixed(2)}×`}
            onValueChange={(scale) =>
              applyPatternAction({
                type: 'set_pattern_scale',
                scale,
              })
            }
          />
          <RangeSlider
            label={t('shell.patternPanel.rotation')}
            value={pattern.rotation}
            min={PATTERN_ROTATION_BOUNDS.min}
            max={PATTERN_ROTATION_BOUNDS.max}
            step={PATTERN_ROTATION_BOUNDS.step}
            formatValue={(v) => `${Math.round(v)}°`}
            onValueChange={(rotation) =>
              applyPatternAction({
                type: 'set_pattern_rotation',
                rotation,
              })
            }
          />
        </SurfaceCard>
      ) : (
        <p className="text-xs text-foreground-muted">{t('shell.patternPanel.emptyHint')}</p>
      )}
    </div>
  );
}
