import { useId, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Badge,
  Button,
  RangeSlider,
  StatusBanner,
  SurfaceCard,
  ToggleSwitch,
  cn,
} from '../../components/ui/index.ts';
import { useStudioSessionStore } from '../../store/index.ts';
import type { PrintPosition } from '../../types/api.ts';
import {
  PRINT_OFFSET_BOUNDS,
  PRINT_ROTATION_BOUNDS,
  PRINT_SCALE_BOUNDS,
  readUploadedPrintFile,
  STARTER_PRINT_ASSETS,
  type PrintAssetRecord,
} from './printCustomization.ts';

export interface PrintsCustomizationPanelProps {
  readonly selectedPrintId?: string | null;
  readonly onSelectPrintId?: (printId: string | null) => void;
  readonly armedAssetId?: string | null;
  readonly onArmAssetId?: (assetId: string | null) => void;
  readonly onOpenAssistant?: () => void;
}

/**
 * Localized prints & image upload panel (`P07-T006`, `FR-PRINT-001`).
 * Offers built-in starter icons (Antigravity, Codex, Python, React, WearCraft),
 * validated custom image upload (PNG/JPEG/WebP <= 10 MB) with preview, direct click-to-place
 * on the 3D T-shirt, an entry point to the AI Assistant for generative print creation (P08),
 * and per-print side, X/Y offset, size (scale), rotation, visibility, replacement, and removal.
 */
export function PrintsCustomizationPanel({
  selectedPrintId: controlledSelectedPrintId,
  onSelectPrintId,
  armedAssetId,
  onArmAssetId,
  onOpenAssistant,
}: PrintsCustomizationPanelProps) {
  const { t } = useTranslation('studio');
  const uploadInputId = useId();
  const prints = useStudioSessionStore((state) => state.prints);
  const uploadedPrintAssets = useStudioSessionStore((state) => state.uploadedPrintAssets);
  const registerUploadedPrintAsset = useStudioSessionStore(
    (state) => state.registerUploadedPrintAsset,
  );
  const applyPrintAction = useStudioSessionStore((state) => state.applyPrintAction);
  const cleanupOrphanPrintAssets = useStudioSessionStore((state) => state.cleanupOrphanPrintAssets);

  const [internalSelectedPrintId, setInternalSelectedPrintId] = useState<string | null>(null);
  const [defaultPosition, setDefaultPosition] = useState<PrintPosition>('front_center');
  const [pendingUpload, setPendingUpload] = useState<PrintAssetRecord | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedPrintId =
    controlledSelectedPrintId !== undefined ? controlledSelectedPrintId : internalSelectedPrintId;
  const setSelectedPrintId = onSelectPrintId ?? setInternalSelectedPrintId;

  const allAssets: readonly PrintAssetRecord[] = [...STARTER_PRINT_ASSETS, ...uploadedPrintAssets];
  const activePrint =
    prints.find((p) => p.id === selectedPrintId) ?? prints[prints.length - 1] ?? null;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const result = await readUploadedPrintFile(file);
    if (!result.ok) {
      setUploadError(result.message);
      setPendingUpload(null);
      return;
    }

    setUploadError(null);
    registerUploadedPrintAsset(result.asset);
    setPendingUpload(result.asset);
    onArmAssetId?.(result.asset.id);
  }

  function handleApplyAsset(assetId: string, mode: 'add' | 'replace' = 'add'): void {
    onArmAssetId?.(null);
    if (mode === 'replace' && activePrint) {
      applyPrintAction({ type: 'replace_print', printId: activePrint.id, assetId });
      return;
    }
    const res = applyPrintAction({
      type: 'add_print',
      assetId,
      position: defaultPosition,
    });
    if (res.ok && res.printId) {
      setSelectedPrintId(res.printId);
    }
  }

  function handleRemovePrint(printId: string): void {
    applyPrintAction({ type: 'remove_print', printId });
    cleanupOrphanPrintAssets();
    if (selectedPrintId === printId) {
      setSelectedPrintId(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-foreground-muted">{t('shell.panels.prints.summary')}</p>

      {/* Click-to-place interactive hint */}
      {armedAssetId || activePrint ? (
        <div
          role="status"
          className="rounded-control border border-primary/40 bg-primary/10 px-2.5 py-2 text-xs font-medium text-foreground"
        >
          {armedAssetId
            ? t('shell.printPanel.armedUploadHint')
            : t('shell.printPanel.clickToPlaceHint')}
        </div>
      ) : null}

      {/* Starter icon gallery */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-foreground">
          {t('shell.printPanel.starterTitle')}
        </span>
        <div
          role="group"
          aria-label={t('shell.printPanel.starterTitle')}
          className="grid grid-cols-3 gap-1.5"
        >
          {STARTER_PRINT_ASSETS.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => handleApplyAsset(asset.id, 'add')}
              className={cn(
                'flex flex-col items-center gap-1 rounded-control border border-border bg-surface p-2 text-center transition-colors duration-150 ease-standard hover:bg-surface-container',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              )}
            >
              <img
                src={asset.dataUrl}
                alt=""
                aria-hidden="true"
                className="size-9 object-contain"
              />
              <span className="truncate text-[11px] font-medium text-foreground">{asset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom image upload + preview */}
      <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-2">
        <label htmlFor={uploadInputId} className="text-xs font-semibold text-foreground">
          {t('shell.printPanel.uploadLabel')}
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
        <p className="text-[11px] text-foreground-muted">{t('shell.printPanel.uploadHint')}</p>

        {uploadError ? (
          <StatusBanner
            tone="error"
            title={t('shell.printPanel.uploadErrorTitle')}
            description={uploadError}
          />
        ) : null}

        {pendingUpload ? (
          <div className="flex items-center gap-2 rounded-control border border-border bg-surface p-2">
            <img
              src={pendingUpload.dataUrl}
              alt={pendingUpload.name}
              className="size-10 rounded-xs object-contain"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-xs font-medium text-foreground">
                {pendingUpload.name}
              </span>
              <div className="flex flex-wrap gap-1">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleApplyAsset(pendingUpload.id, 'add')}
                >
                  {t('shell.printPanel.applyUpload')}
                </Button>
                {activePrint ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleApplyAsset(pendingUpload.id, 'replace')}
                  >
                    {t('shell.printPanel.replaceActive')}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      {/* AI Print Generation CTA */}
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
          <span>{t('shell.printPanel.createWithAi')}</span>
        </Button>
      ) : null}

      {/* Default anchor selector for newly added / active print */}
      <div
        role="group"
        aria-label={t('shell.printPanel.placementLabel')}
        className="grid grid-cols-2 gap-1.5"
      >
        {(['front_center', 'back_center'] as const).map((pos) => (
          <Button
            key={pos}
            size="sm"
            variant={(activePrint?.position ?? defaultPosition) === pos ? 'primary' : 'secondary'}
            aria-pressed={(activePrint?.position ?? defaultPosition) === pos}
            onClick={() => {
              setDefaultPosition(pos);
              if (activePrint) {
                applyPrintAction({
                  type: 'set_print_position',
                  printId: activePrint.id,
                  position: pos,
                });
              }
            }}
          >
            {t(`shell.printPanel.positions.${pos}`)}
          </Button>
        ))}
      </div>

      {/* Active prints list & transform sliders */}
      {prints.length > 0 ? (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-foreground">
            {t('shell.printPanel.activePrintsTitle', { count: prints.length })}
          </span>
          <div className="flex flex-col gap-1.5">
            {prints.map((layer) => {
              const asset = allAssets.find((a) => a.id === layer.assetId);
              const isSelected = activePrint?.id === layer.id;
              return (
                <div
                  key={layer.id}
                  data-print-layer={layer.id}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-control border p-2',
                    isSelected ? 'border-primary bg-surface-container' : 'border-border bg-surface',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onArmAssetId?.(null);
                      setSelectedPrintId(layer.id);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {asset ? (
                      <img
                        src={asset.dataUrl}
                        alt={asset.name}
                        className="size-7 shrink-0 object-contain"
                      />
                    ) : null}
                    <span className="truncate text-xs font-medium text-foreground">
                      {asset?.name ?? layer.assetId}
                    </span>
                    <Badge tone="neutral">
                      {t(`shell.printPanel.positions.${layer.position}`)}
                    </Badge>
                  </button>
                  <Button size="sm" variant="ghost" onClick={() => handleRemovePrint(layer.id)}>
                    {t('shell.printPanel.remove')}
                  </Button>
                </div>
              );
            })}
          </div>

          {activePrint ? (
            <SurfaceCard tone="inset" padding="sm" className="flex flex-col gap-3">
              <RangeSlider
                label={t('shell.printPanel.scale')}
                value={activePrint.scale}
                min={PRINT_SCALE_BOUNDS.min}
                max={PRINT_SCALE_BOUNDS.max}
                step={PRINT_SCALE_BOUNDS.step}
                formatValue={(v) => `${v.toFixed(2)}×`}
                onValueChange={(scale) =>
                  applyPrintAction({
                    type: 'set_print_scale',
                    printId: activePrint.id,
                    scale,
                  })
                }
              />
              <RangeSlider
                label={t('shell.printPanel.offsetX')}
                value={activePrint.offsetX}
                min={PRINT_OFFSET_BOUNDS.min}
                max={PRINT_OFFSET_BOUNDS.max}
                step={PRINT_OFFSET_BOUNDS.step}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onValueChange={(offsetX) =>
                  applyPrintAction({
                    type: 'set_print_position',
                    printId: activePrint.id,
                    position: activePrint.position,
                    offsetX,
                  })
                }
              />
              <RangeSlider
                label={t('shell.printPanel.offsetY')}
                value={activePrint.offsetY}
                min={PRINT_OFFSET_BOUNDS.min}
                max={PRINT_OFFSET_BOUNDS.max}
                step={PRINT_OFFSET_BOUNDS.step}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onValueChange={(offsetY) =>
                  applyPrintAction({
                    type: 'set_print_position',
                    printId: activePrint.id,
                    position: activePrint.position,
                    offsetY,
                  })
                }
              />
              <RangeSlider
                label={t('shell.printPanel.rotation')}
                value={activePrint.rotation}
                min={PRINT_ROTATION_BOUNDS.min}
                max={PRINT_ROTATION_BOUNDS.max}
                step={PRINT_ROTATION_BOUNDS.step}
                formatValue={(v) => `${Math.round(v)}°`}
                onValueChange={(rotation) =>
                  applyPrintAction({
                    type: 'set_print_rotation',
                    printId: activePrint.id,
                    rotation,
                  })
                }
              />
              <div className="flex items-center justify-between gap-2">
                <ToggleSwitch
                  label={t('shell.printPanel.visible')}
                  checked={activePrint.visible}
                  onCheckedChange={(visible) =>
                    applyPrintAction({
                      type: 'set_print_visibility',
                      printId: activePrint.id,
                      visible,
                    })
                  }
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    applyPrintAction({
                      type: 'set_print_position',
                      printId: activePrint.id,
                      position: activePrint.position,
                      offsetX: 0,
                      offsetY: 0,
                    })
                  }
                >
                  {t('shell.printPanel.centerPosition')}
                </Button>
              </div>
            </SurfaceCard>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
