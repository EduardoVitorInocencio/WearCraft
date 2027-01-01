import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MockAccountCard, PreferencesControls } from '../../features/account/index.ts';
import {
  CATALOG_PATTERN_ASSETS,
  ColorCustomizationPanel,
  MaterialCatalogPanel,
  PatternsCustomizationPanel,
  PrintsCustomizationPanel,
  RegionSelectorPanel,
  ResetCustomizationPanel,
  resolveEffectiveRegionColors,
  resolveEffectiveRegionMaterials,
  resolveEffectiveRegionPbr,
  STARTER_PRINT_ASSETS,
} from '../../features/customization/index.ts';
import {
  applyCameraCommand,
  buildGarmentRegionCatalog,
  DEFAULT_CAMERA_STATE,
  DEFAULT_LIGHTING_PRESET_ID,
  GarmentSceneFacade,
  getActiveGarmentRecord,
  LIGHTING_PRESET_IDS,
  selectGarmentRegion,
  type CameraCommand,
  type CameraViewState,
  type GarmentRegionId,
  type GarmentSceneFacadeProps,
  type LightingPresetId,
  type SurfacePrintHit,
} from '../../rendering/index.ts';
import { getErrorTranslationKey, useStudioSessionStore } from '../../store/index.ts';
import {
  AIAssistantTrigger,
  ContextualInspector,
  FloatingToolDock,
  GarmentViewportFrame,
  UnsavedChangesDialog,
  type StudioPanelId,
} from '../shared/index.ts';
import {
  Button,
  IconButton,
  StatusBanner,
  ToggleSwitch,
  type PanelSheetState,
} from '../ui/index.ts';
import { isDockPanel, SHELL_DOCK_TOOLS } from './studioPanelNavigation.ts';

const MOBILE_BREAKPOINT = 768;

export interface StudioShellProps {
  readonly onBackToDesigns: () => void;
  /** Optional scene facade overrides for deterministic testing of WebGL/load/error states. */
  readonly sceneOverrides?: Pick<
    GarmentSceneFacadeProps,
    'checkWebGL' | 'loader' | 'assetUrlOverride' | 'onDiagnosticChange' | 'onCaptureReady'
  >;
}

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT;
}

function PanelHeaderIcon({ id }: { readonly id: StudioPanelId }) {
  switch (id) {
    case 'select':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M4 3l11 6-5 2-2 5-4-13Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'colors':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="8" cy="8.5" r="1.2" fill="currentColor" />
          <circle cx="12" cy="8.5" r="1.2" fill="currentColor" />
          <circle cx="10" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'materials':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M3.5 7.5 10 4l6.5 3.5L10 11 3.5 7.5Zm0 5L10 16l6.5-3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'prints':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <rect
            x="3.5"
            y="4"
            width="13"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="m6 13 2.5-3 2.5 2.5 2-2 2 2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'patterns':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M4 4h4v4H4V4Zm8 0h4v4h-4V4ZM4 12h4v4H4v-4Zm8 0h4v4h-4v-4Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'lighting':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'assistant':
      return (
        <span className="text-ai-accent" aria-hidden="true">
          ✦
        </span>
      );
    case 'camera':
    case 'save-export':
    case 'preferences':
    case 'reset':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="10" cy="10" r="2" fill="currentColor" />
        </svg>
      );
  }
}

/**
 * WearCraft StudioShell aligned with canonical Figma studio frames:
 * - Desktop 1440×900 (`12:198`, `15:1382`, `15:3672`, `18:9351`, `26:16031`)
 * - Mobile 390×844 (`13:707`, `18:9399`, `18:9400`)
 */
export function StudioShell({ onBackToDesigns, sceneOverrides }: StudioShellProps) {
  const { t } = useTranslation(['studio', 'errors']);
  const inspectorRegionId = useId();
  const garmentRecord = getActiveGarmentRecord('tshirt');
  const regionCatalog = useMemo(() => buildGarmentRegionCatalog(garmentRecord), [garmentRecord]);
  const [selectedRegion, setSelectedRegion] = useState<GarmentRegionId | null>(null);
  const [selectedPrintId, setSelectedPrintId] = useState<string | null>(null);
  const [armedPrintAssetId, setArmedPrintAssetId] = useState<string | null>(null);
  const [cameraState, setCameraState] = useState<CameraViewState>(DEFAULT_CAMERA_STATE);
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>(
    DEFAULT_LIGHTING_PRESET_ID,
  );
  const [shadowsEnabled, setShadowsEnabled] = useState(true);
  const [activePanel, setActivePanel] = useState<StudioPanelId | null>(null);
  const [sheetState, setSheetState] = useState<PanelSheetState>('partial');
  const [unsavedDialogOpen, setUnsavedDialogOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(isMobileViewport);
  const dockRef = useRef<HTMLDivElement>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const handleCameraCommand = useCallback(
    (command: CameraCommand) => {
      setCameraState((current) => applyCameraCommand(current, command, garmentRecord).state);
    },
    [garmentRecord],
  );

  const handleSelectRegion = useCallback(
    (region: GarmentRegionId | null) => {
      setSelectedRegion((current) => {
        const result = selectGarmentRegion(regionCatalog, region, current);
        return result.ok ? result.selectedRegion : current;
      });
    },
    [regionCatalog],
  );

  const undoCount = useStudioSessionStore((state) => state.undoCount);
  const redoCount = useStudioSessionStore((state) => state.redoCount);
  const isDirty = useStudioSessionStore((state) => state.isDirty);
  const saveStatus = useStudioSessionStore((state) => state.saveStatus);
  const colors = useStudioSessionStore((state) => state.colors);
  const materials = useStudioSessionStore((state) => state.materials);
  const pbrOverrides = useStudioSessionStore((state) => state.pbrOverrides);
  const textures = useStudioSessionStore((state) => state.textures);
  const prints = useStudioSessionStore((state) => state.prints);
  const uploadedPrintAssets = useStudioSessionStore((state) => state.uploadedPrintAssets);
  const pattern = useStudioSessionStore((state) => state.pattern);
  const uploadedPatternAssets = useStudioSessionStore((state) => state.uploadedPatternAssets);
  const applyPrintAction = useStudioSessionStore((state) => state.applyPrintAction);
  const allPrintAssets = useMemo(
    () => [...STARTER_PRINT_ASSETS, ...uploadedPrintAssets],
    [uploadedPrintAssets],
  );
  const allPatternAssets = useMemo(
    () => [...CATALOG_PATTERN_ASSETS, ...uploadedPatternAssets],
    [uploadedPatternAssets],
  );
  const activePrintId = useMemo(
    () =>
      prints.find((p) => p.id === selectedPrintId)?.id ??
      (prints.length > 0 ? prints[prints.length - 1].id : null),
    [prints, selectedPrintId],
  );
  const isPrintPlacementActive =
    activePanel === 'prints' && Boolean(armedPrintAssetId || activePrintId);

  const handlePlacePrintAtSurface = useCallback(
    (hit: SurfacePrintHit) => {
      if (armedPrintAssetId) {
        const res = applyPrintAction({
          type: 'add_print',
          assetId: armedPrintAssetId,
          position: hit.position,
          offsetX: hit.offsetX,
          offsetY: hit.offsetY,
        });
        if (res.ok && res.printId) {
          setSelectedPrintId(res.printId);
          setArmedPrintAssetId(null);
        }
        return;
      }
      if (activePrintId) {
        applyPrintAction({
          type: 'set_print_position',
          printId: activePrintId,
          position: hit.position,
          offsetX: hit.offsetX,
          offsetY: hit.offsetY,
        });
      }
    },
    [activePrintId, applyPrintAction, armedPrintAssetId],
  );
  const effectiveRegionColors = useMemo(() => resolveEffectiveRegionColors(colors), [colors]);
  const effectiveRegionMaterials = useMemo(
    () => resolveEffectiveRegionMaterials(materials),
    [materials],
  );
  const effectiveRegionPbr = useMemo(
    () => resolveEffectiveRegionPbr(materials, pbrOverrides),
    [materials, pbrOverrides],
  );
  const undo = useStudioSessionStore((state) => state.undo);
  const redo = useStudioSessionStore((state) => state.redo);
  const saveDesign = useStudioSessionStore((state) => state.saveDesign);
  const discardUnsavedChanges = useStudioSessionStore((state) => state.discardUnsavedChanges);
  const lastError = useStudioSessionStore((state) => state.lastError);
  const clearLastError = useStudioSessionStore((state) => state.clearLastError);

  const canUndo = undoCount > 0;
  const canRedo = redoCount > 0;
  const saveDisabled = (!isDirty && saveStatus !== 'error') || saveStatus === 'saving';
  const saveStatusText = t(`shell.saveStatus.${saveStatus}`);

  const closeInspector = useCallback(() => {
    setActivePanel(null);
    setSheetState('partial');
    (lastTriggerRef.current ?? dockRef.current?.querySelector('button'))?.focus();
  }, []);

  function selectPanel(id: StudioPanelId): void {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    if (activePanel === id) {
      closeInspector();
    } else {
      setActivePanel(id);
      setSheetState('partial');
    }
  }

  function toggleSheetState(): void {
    setSheetState((current) => (current === 'expanded' ? 'partial' : 'expanded'));
  }

  function handleBackAttempt(): void {
    if (isDirty) {
      setUnsavedDialogOpen(true);
      return;
    }
    onBackToDesigns();
  }

  function handleDiscardAndLeave(): void {
    discardUnsavedChanges();
    setUnsavedDialogOpen(false);
    onBackToDesigns();
  }

  useEffect(() => {
    const handleResize = () => setIsMobile(isMobileViewport());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleGlobalShortcuts = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((event.ctrlKey || event.metaKey) && !event.altKey) {
        const lowerKey = event.key.toLowerCase();
        if (lowerKey === 'z' && !event.shiftKey) {
          event.preventDefault();
          undo();
          return;
        }
        if ((lowerKey === 'z' && event.shiftKey) || lowerKey === 'y') {
          event.preventDefault();
          redo();
          return;
        }
        return;
      }

      if (event.altKey) return;
      if (event.key !== 'f' && event.key !== 'F') return;
      event.preventDefault();
      handleCameraCommand({ type: 'reset' });
    };
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [handleCameraCommand, redo, undo]);

  useEffect(() => {
    if (!activePanel) return;
    inspectorRef.current?.querySelector('button')?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeInspector();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [activePanel, closeInspector]);

  const historyControls = (
    <div
      role="group"
      aria-label={t('shell.historyControls')}
      className="inline-flex items-center gap-1 rounded-pill border border-border bg-surface-elevated p-1 shadow-sm"
    >
      <IconButton
        aria-label={t('shell.undo')}
        variant="secondary"
        shape="pill"
        disabled={!canUndo}
        onClick={undo}
        className="size-touch-target bg-surface"
      >
        <span className="font-display text-sm font-bold">↶</span>
      </IconButton>
      <IconButton
        aria-label={t('shell.redo')}
        variant="secondary"
        shape="pill"
        disabled={!canRedo}
        onClick={redo}
        className="size-touch-target bg-surface"
      >
        <span className="font-display text-sm font-bold">↷</span>
      </IconButton>
      <Button
        variant="ghost"
        size="sm"
        aria-pressed={activePanel === 'reset'}
        onClick={() => selectPanel('reset')}
        className="rounded-pill px-2.5 font-display text-xs font-bold"
      >
        {t('shell.panels.reset.title')}
      </Button>
    </div>
  );

  const saveButton = (
    <Button
      variant="primary"
      size="sm"
      disabled={saveDisabled}
      loading={saveStatus === 'saving'}
      data-dirty={isDirty ? 'true' : 'false'}
      onClick={saveDesign}
      className="font-display text-sm font-bold"
    >
      {t('shell.save')}
    </Button>
  );

  return (
    <main className="relative min-h-screen bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-foreground md:px-studio-edge md:py-studio-edge">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1440px] flex-col gap-2 md:min-h-[calc(100vh-3rem)] md:gap-3">
        {/* Studio Header — Figma Desktop 18:11840 / Mobile 18:18649 */}
        <header className="flex min-h-[54px] flex-wrap items-center justify-between gap-2 rounded-panel px-1 md:min-h-[72px] md:px-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={t('shell.myDesigns')}
              onClick={handleBackAttempt}
              className="inline-flex min-h-touch-target items-center gap-1 rounded-control px-2 font-display text-sm font-bold text-foreground transition-colors duration-150 ease-standard hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              <span aria-hidden="true">←</span>
              <span aria-hidden="true">{t('shell.myDesigns')}</span>
            </button>

            {!isMobile ? (
              <div className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-3">
                <h1 className="truncate font-display text-sm font-bold text-foreground">
                  {t('shell.title')}
                </h1>
              </div>
            ) : null}
          </div>

          {!isMobile ? (
            <div className="flex items-center gap-2">
              {historyControls}
              <span
                role={saveStatus === 'error' ? 'alert' : 'status'}
                className={
                  saveStatus === 'error'
                    ? 'font-sans text-xs font-medium text-destructive'
                    : 'font-sans text-xs text-foreground-muted'
                }
              >
                {saveStatusText}
              </span>
            </div>
          ) : null}

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={activePanel === 'preferences'}
              onClick={() => selectPanel('preferences')}
              className="font-display text-sm font-bold"
            >
              {t('shell.panels.preferences.title')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={activePanel === 'save-export'}
              onClick={() => selectPanel('save-export')}
              className="font-display text-sm font-bold"
            >
              {t('shell.panels.save-export.title')}
            </Button>
            {!isMobile ? saveButton : null}
            {isMobile ? (
              <AIAssistantTrigger
                compact
                label={t('shell.panels.assistant.title')}
                open={activePanel === 'assistant'}
                drawerId={inspectorRegionId}
                onToggle={() => selectPanel('assistant')}
              />
            ) : null}
          </div>
        </header>

        {/* Mobile project title, status & history/save bar — Figma 18:18669 / 18:18661 */}
        {isMobile ? (
          <div className="flex flex-col gap-2 pl-1">
            <div className="flex flex-col items-start gap-1">
              <div className="inline-flex min-h-touch-target items-center rounded-control border border-border bg-surface px-3">
                <h1 className="truncate font-display text-sm font-bold text-foreground">
                  {t('shell.title')}
                </h1>
              </div>
              <span
                role={saveStatus === 'error' ? 'alert' : 'status'}
                className={
                  saveStatus === 'error'
                    ? 'font-sans text-xs font-medium text-destructive'
                    : 'font-sans text-xs text-foreground-muted'
                }
              >
                {saveStatusText}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {historyControls}
              {saveButton}
            </div>
          </div>
        ) : null}

        {/* Action validation error feedback banner (P07-T011) */}
        {lastError ? (
          <StatusBanner
            tone="error"
            title={t('actionFailedTitle', { ns: 'errors' })}
            description={t(getErrorTranslationKey(lastError.error.code), {
              ns: 'errors',
              defaultValue: lastError.error.message,
            })}
            action={
              <Button size="sm" variant="ghost" onClick={clearLastError}>
                {t('dismiss', { ns: 'errors' })}
              </Button>
            }
          />
        ) : null}

        {/* Workspace — Figma Desktop 18:11881 / Mobile 18:18683 */}
        <div className="relative flex min-h-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <div
            ref={dockRef}
            className="relative z-30 order-2 flex w-full min-w-0 flex-col items-center gap-1.5 md:order-1 md:w-auto md:justify-center"
          >
            <FloatingToolDock
              tools={SHELL_DOCK_TOOLS.map((id) => ({ id, label: t(`shell.panels.${id}.title`) }))}
              activeTool={isDockPanel(activePanel) ? activePanel : null}
              onSelectTool={selectPanel}
              orientation={isMobile ? 'horizontal' : 'vertical'}
              ariaLabel={t('shell.toolDock')}
              className="max-w-full"
            />
            {isMobile ? (
              <span aria-hidden="true" className="h-1 w-24 rounded-xs bg-foreground/35" />
            ) : null}
          </div>

          <div className="order-1 flex min-h-0 flex-1 flex-col items-center justify-center md:order-2">
            <GarmentViewportFrame
              angle={cameraState.view}
              onAngleChange={(nextView) =>
                handleCameraCommand({ type: 'set-view', view: nextView })
              }
              onRotate={(direction) => handleCameraCommand({ type: 'rotate', direction })}
              onZoom={(direction) => handleCameraCommand({ type: 'zoom', direction })}
              onResetView={() => handleCameraCommand({ type: 'reset' })}
              labels={{
                viewportLabel: t('shell.viewport'),
                angleAriaLabel: t('shell.angle'),
                frontLabel: t('shell.front'),
                backLabel: t('shell.back'),
                resetLabel: t('shell.resetView'),
                rotateLeftLabel: t('shell.rotateLeft'),
                rotateRightLabel: t('shell.rotateRight'),
                zoomInLabel: t('shell.zoomIn'),
                zoomOutLabel: t('shell.zoomOut'),
              }}
              toolbarEnd={
                <Button
                  variant="secondary"
                  size="sm"
                  aria-pressed={activePanel === 'camera'}
                  onClick={() => selectPanel('camera')}
                  className="rounded-pill border border-border bg-surface font-display text-xs font-bold text-foreground hover:bg-surface-container"
                >
                  {t('shell.panels.camera.title')}
                </Button>
              }
              className="min-h-[420px] w-full flex-1 md:min-h-[540px]"
            >
              <GarmentSceneFacade
                garmentType="tshirt"
                selectedRegion={selectedRegion}
                regionColors={effectiveRegionColors}
                regionMaterials={effectiveRegionMaterials}
                regionPbr={effectiveRegionPbr}
                regionTextures={textures}
                pattern={pattern}
                patternAssets={allPatternAssets}
                prints={prints}
                printAssets={allPrintAssets}
                printPlacementActive={isPrintPlacementActive}
                onPlacePrintAtSurface={handlePlacePrintAtSurface}
                onSelectRegion={handleSelectRegion}
                cameraState={cameraState}
                onCameraCommand={handleCameraCommand}
                lightingPreset={lightingPreset}
                shadowsEnabled={shadowsEnabled}
                onLightingPresetChange={setLightingPreset}
                retryLabel={t('shell.retryViewport')}
                checkWebGL={sceneOverrides?.checkWebGL}
                loader={sceneOverrides?.loader}
                assetUrlOverride={sceneOverrides?.assetUrlOverride}
                onDiagnosticChange={sceneOverrides?.onDiagnosticChange}
                onCaptureReady={sceneOverrides?.onCaptureReady}
              />
            </GarmentViewportFrame>
          </div>

          {activePanel && isMobile ? (
            <button
              type="button"
              aria-label={t('shell.dismissInspector')}
              className="fixed inset-0 z-10 bg-foreground/30"
              onClick={closeInspector}
            />
          ) : null}

          {activePanel ? (
            <div
              id={inspectorRegionId}
              ref={inspectorRef}
              className={
                isMobile
                  ? 'fixed inset-x-0 bottom-[calc(5.25rem+max(1rem,env(safe-area-inset-bottom)))] z-20 mx-auto w-full max-w-[390px] px-4'
                  : 'order-3 flex shrink-0 items-center'
              }
            >
              <ContextualInspector
                activeTool={activePanel}
                title={t(`shell.panels.${activePanel}.title`)}
                headerIcon={<PanelHeaderIcon id={activePanel} />}
                size={activePanel === 'assistant' ? 'drawer' : 'inspector'}
                presentation={isMobile ? 'sheet' : 'floating'}
                sheetState={sheetState}
                onToggleSheetState={isMobile ? toggleSheetState : undefined}
                sheetStatusLabel={
                  sheetState === 'expanded'
                    ? t('shell.sheetExpandedLabel')
                    : t('shell.sheetPartialLabel')
                }
                sheetToggleLabel={
                  sheetState === 'expanded'
                    ? t('shell.collapseInspector')
                    : t('shell.expandInspector')
                }
                onClose={closeInspector}
                closeLabel={t('shell.closeInspector')}
                className={isMobile ? 'max-w-none' : undefined}
              >
                {activePanel === 'select' ? (
                  <RegionSelectorPanel
                    regions={regionCatalog}
                    selectedRegion={selectedRegion}
                    onSelectRegion={handleSelectRegion}
                  />
                ) : activePanel === 'colors' ? (
                  <ColorCustomizationPanel
                    regions={regionCatalog}
                    selectedRegion={
                      selectedRegion === 'body' ||
                      selectedRegion === 'collar' ||
                      selectedRegion === 'sleeves'
                        ? selectedRegion
                        : null
                    }
                    onSelectRegion={handleSelectRegion}
                  />
                ) : activePanel === 'materials' ? (
                  <MaterialCatalogPanel
                    regions={regionCatalog}
                    selectedRegion={
                      selectedRegion === 'body' ||
                      selectedRegion === 'collar' ||
                      selectedRegion === 'sleeves'
                        ? selectedRegion
                        : null
                    }
                    onSelectRegion={handleSelectRegion}
                  />
                ) : activePanel === 'prints' ? (
                  <PrintsCustomizationPanel
                    selectedPrintId={selectedPrintId}
                    onSelectPrintId={setSelectedPrintId}
                    armedAssetId={armedPrintAssetId}
                    onArmAssetId={setArmedPrintAssetId}
                    onOpenAssistant={() => selectPanel('assistant')}
                  />
                ) : activePanel === 'patterns' ? (
                  <PatternsCustomizationPanel onOpenAssistant={() => selectPanel('assistant')} />
                ) : activePanel === 'reset' ? (
                  <ResetCustomizationPanel
                    selectedRegion={
                      selectedRegion === 'body' ||
                      selectedRegion === 'collar' ||
                      selectedRegion === 'sleeves'
                        ? selectedRegion
                        : null
                    }
                  />
                ) : activePanel === 'preferences' ? (
                  <div className="flex flex-col gap-3">
                    <MockAccountCard compact />
                    <PreferencesControls compact />
                  </div>
                ) : activePanel === 'lighting' ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-foreground-muted">
                      {t('shell.panels.lighting.summary')}
                    </p>
                    <div
                      role="group"
                      aria-label={t('shell.lightingPresets.label')}
                      className="grid grid-cols-2 gap-2"
                    >
                      {LIGHTING_PRESET_IDS.map((presetId) => (
                        <Button
                          key={presetId}
                          size="sm"
                          variant={lightingPreset === presetId ? 'primary' : 'secondary'}
                          aria-pressed={lightingPreset === presetId}
                          onClick={() => setLightingPreset(presetId)}
                        >
                          {t(`shell.lightingPresets.${presetId}`)}
                        </Button>
                      ))}
                    </div>
                    <ToggleSwitch
                      label={t('shell.lightingPresets.shadowsLabel')}
                      checked={shadowsEnabled}
                      onCheckedChange={setShadowsEnabled}
                    />
                  </div>
                ) : activePanel === 'camera' ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-foreground-muted">
                      {t('shell.panels.camera.summary')}
                    </p>
                    <div className="flex flex-col gap-1 rounded-control border border-border bg-surface p-2.5 text-xs text-foreground">
                      <span>
                        {t('shell.cameraControls.currentView', {
                          view: t(`shell.${cameraState.view}`),
                        })}
                      </span>
                      <span className="text-foreground-muted">
                        {t('shell.cameraControls.zoomDistance', {
                          distance: cameraState.distance.toFixed(2),
                        })}
                      </span>
                    </div>
                    <div
                      role="group"
                      aria-label={t('shell.cameraControls.quickActions')}
                      className="grid grid-cols-2 gap-2"
                    >
                      <Button
                        size="sm"
                        variant={cameraState.view === 'front' ? 'primary' : 'secondary'}
                        onClick={() => handleCameraCommand({ type: 'set-view', view: 'front' })}
                      >
                        {t('shell.front')}
                      </Button>
                      <Button
                        size="sm"
                        variant={cameraState.view === 'back' ? 'primary' : 'secondary'}
                        onClick={() => handleCameraCommand({ type: 'set-view', view: 'back' })}
                      >
                        {t('shell.back')}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCameraCommand({ type: 'zoom', direction: 'in' })}
                      >
                        {t('shell.zoomIn')}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCameraCommand({ type: 'zoom', direction: 'out' })}
                      >
                        {t('shell.zoomOut')}
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCameraCommand({ type: 'reset' })}
                    >
                      {t('shell.resetView')}
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-foreground-muted">
                    {t(`shell.panels.${activePanel}.summary`)}
                  </p>
                )}
              </ContextualInspector>
            </div>
          ) : null}
        </div>

        {/* Desktop floating bottom-right AI Assistant trigger — Figma 11:364 */}
        {!isMobile ? (
          <div className="flex justify-end pt-1">
            <AIAssistantTrigger
              label={t('shell.panels.assistant.title')}
              open={activePanel === 'assistant'}
              drawerId={inspectorRegionId}
              onToggle={() => selectPanel('assistant')}
            />
          </div>
        ) : null}
      </div>

      {/* Unsaved Changes Dialog — Figma 26:15995 / 26:16031 */}
      <UnsavedChangesDialog
        open={unsavedDialogOpen}
        onOpenChange={setUnsavedDialogOpen}
        title={t('shell.unsavedDialog.title')}
        description={t('shell.unsavedDialog.description')}
        keepEditingLabel={t('shell.unsavedDialog.keepEditing')}
        discardLabel={t('shell.unsavedDialog.discard')}
        onKeepEditing={() => setUnsavedDialogOpen(false)}
        onDiscard={handleDiscardAndLeave}
      />
    </main>
  );
}
