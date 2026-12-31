import { Canvas } from '@react-three/fiber';
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import * as THREE from 'three';

import type { EffectivePbrProperties } from '../../features/customization/pbrCustomization.ts';
import type {
  GarmentPatternState,
  PatternAssetRecord,
} from '../../features/customization/patternCustomization.ts';
import type {
  GarmentPrintLayer,
  PrintAssetRecord,
} from '../../features/customization/printCustomization.ts';
import type { GarmentTexturesState } from '../../features/customization/textureCustomization.ts';
import {
  DEFAULT_CAMERA_STATE,
  GarmentCameraRig,
  mapCameraKeyToCommand,
  type CameraCommand,
  type CameraViewState,
} from '../camera/index.ts';
import type { SurfacePrintHit } from '../decals/index.ts';
import {
  DEFAULT_LIGHTING_PRESET_ID,
  mapLightingKeyToPreset,
  StudioLightingRig,
  type LightingPresetId,
} from '../lighting/index.ts';
import {
  GarmentLoadError,
  getActiveGarmentRecord,
  resolveModelAssetUrl,
  type GarmentRegionId,
  type GarmentType,
  type PreparedGarmentModel,
} from '../models/index.ts';
import { GarmentSceneContent, type GarmentLoaderFn } from './GarmentSceneContent.tsx';
import { resolveMobileRenderingProfile } from './mobileRenderingProfile.ts';
import {
  classifySceneError,
  detectWebGLSupport,
  type SceneDiagnosticState,
  type WebGLCapabilityReport,
} from './rendererCapabilities.ts';
import { captureCanvasPngDataUrl } from './resourceDisposal.ts';

export interface GarmentSceneFacadeProps {
  readonly garmentType?: GarmentType;
  readonly assetUrlOverride?: string;
  readonly selectedRegion?: GarmentRegionId | null;
  readonly regionColors?: Readonly<Partial<Record<GarmentRegionId, string>>>;
  readonly regionMaterials?: Readonly<Partial<Record<GarmentRegionId, string>>>;
  readonly regionPbr?: Readonly<Partial<Record<GarmentRegionId, EffectivePbrProperties>>>;
  readonly regionTextures?: GarmentTexturesState;
  readonly pattern?: GarmentPatternState | null;
  readonly patternAssets?: readonly PatternAssetRecord[];
  readonly prints?: readonly GarmentPrintLayer[];
  readonly printAssets?: readonly PrintAssetRecord[];
  readonly printPlacementActive?: boolean;
  readonly onPlacePrintAtSurface?: (hit: SurfacePrintHit) => void;
  readonly onSelectRegion?: (region: GarmentRegionId) => void;
  readonly cameraState?: CameraViewState;
  readonly onCameraCommand?: (command: CameraCommand) => void;
  readonly lightingPreset?: LightingPresetId;
  readonly shadowsEnabled?: boolean;
  readonly onLightingPresetChange?: (preset: LightingPresetId) => void;
  readonly checkWebGL?: () => WebGLCapabilityReport;
  readonly loader?: GarmentLoaderFn;
  readonly onDiagnosticChange?: (diagnostic: SceneDiagnosticState) => void;
  readonly onCaptureReady?: (capturePng: () => string | null) => void;
  readonly retryLabel?: string;
  readonly className?: string;
}

interface CanvasErrorBoundaryProps {
  readonly onRenderError: (error: Error) => void;
  readonly children: ReactNode;
}

interface CanvasErrorBoundaryState {
  readonly hasError: boolean;
}

class CanvasErrorBoundary extends Component<CanvasErrorBoundaryProps, CanvasErrorBoundaryState> {
  override state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    this.props.onRenderError(error);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * Narrow rendering facade separating React UI from Three.js / R3F internals (ADR-007).
 * Handles loading progress, distinguishable failure diagnostics (missing asset, load failure,
 * unsupported WebGL, render/context-loss failure), retry recovery, visibility-aware frameloop,
 * PNG capture, and clean GPU resource disposal.
 */
export function GarmentSceneFacade({
  garmentType = 'tshirt',
  assetUrlOverride,
  selectedRegion = null,
  regionColors,
  regionMaterials,
  regionPbr,
  regionTextures,
  pattern = null,
  patternAssets,
  prints,
  printAssets,
  printPlacementActive = false,
  onPlacePrintAtSurface,
  onSelectRegion,
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraCommand,
  lightingPreset = DEFAULT_LIGHTING_PRESET_ID,
  shadowsEnabled = true,
  onLightingPresetChange,
  checkWebGL = detectWebGLSupport,
  loader,
  onDiagnosticChange,
  onCaptureReady,
  retryLabel = 'Try again',
  className,
}: GarmentSceneFacadeProps) {
  const record = useMemo(() => getActiveGarmentRecord(garmentType), [garmentType]);
  const assetUrl = assetUrlOverride ?? resolveModelAssetUrl(record);
  const webglReport = useMemo(() => checkWebGL(), [checkWebGL]);
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);
  const contextLossCleanupRef = useRef<(() => void) | null>(null);

  const [reloadNonce, setReloadNonce] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );

  const mobileProfile = useMemo(() => {
    const coarsePointer =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : false;
    const nav =
      typeof navigator !== 'undefined'
        ? (navigator as Navigator & { deviceMemory?: number })
        : undefined;
    return resolveMobileRenderingProfile({
      viewportWidth,
      coarsePointer,
      deviceMemoryGb: nav?.deviceMemory,
      hardwareConcurrency: nav?.hardwareConcurrency,
    });
  }, [viewportWidth]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [diagnostic, setDiagnostic] = useState<SceneDiagnosticState>(() =>
    webglReport.supported
      ? { status: 'loading', progress: 0, message: `Loading ${record.modelAssetId}...` }
      : {
          status: 'unsupported-webgl',
          code: 'WEBGL_UNSUPPORTED',
          errorKind: 'unsupported-webgl',
          message: webglReport.reason ?? 'WebGL is not supported in this browser.',
        },
  );

  useEffect(() => {
    onDiagnosticChange?.(diagnostic);
  }, [diagnostic, onDiagnosticChange]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsDocumentVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    return () => {
      contextLossCleanupRef.current?.();
      contextLossCleanupRef.current = null;
      canvasElementRef.current = null;
    };
  }, []);

  const handleProgress = useCallback(
    (progress01: number) => {
      setDiagnostic((current) =>
        current.status === 'loading'
          ? {
              status: 'loading',
              progress: progress01,
              message: `Loading ${record.modelAssetId}... (${Math.round(progress01 * 100)}%)`,
            }
          : current,
      );
    },
    [record.modelAssetId],
  );

  const handleLoaded = useCallback((model: PreparedGarmentModel) => {
    setDiagnostic({
      status: 'ready',
      progress: 1,
      message: `Loaded ${model.record.modelAssetId} (${model.validation.supportedRegions.join(', ')}).`,
    });
  }, []);

  const handleLoadError = useCallback((error: GarmentLoadError) => {
    setDiagnostic({
      status: 'error',
      code: error.code,
      errorKind: classifySceneError(error.code),
      message: error.message,
    });
  }, []);

  const handleRenderError = useCallback((error: Error) => {
    setDiagnostic({
      status: 'error',
      code: 'RENDER_FAILURE',
      errorKind: 'render-failure',
      message: error.message || '3D viewport encountered a rendering error.',
    });
  }, []);

  const handleRetry = useCallback(() => {
    if (!webglReport.supported) return;
    setDiagnostic({
      status: 'loading',
      progress: 0,
      message: `Loading ${record.modelAssetId}...`,
    });
    setReloadNonce((n) => n + 1);
  }, [record.modelAssetId, webglReport.supported]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (onLightingPresetChange) {
        const nextPreset = mapLightingKeyToPreset(event.key, lightingPreset);
        if (nextPreset) {
          event.preventDefault();
          onLightingPresetChange(nextPreset);
          return;
        }
      }
      if (!onCameraCommand) return;
      const command = mapCameraKeyToCommand(event.key);
      if (!command) return;
      event.preventDefault();
      onCameraCommand(command);
    },
    [lightingPreset, onCameraCommand, onLightingPresetChange],
  );

  return (
    <div
      tabIndex={onCameraCommand || onLightingPresetChange ? 0 : undefined}
      onKeyDown={handleKeyDown}
      data-scene-status={diagnostic.status}
      data-scene-error-kind={diagnostic.errorKind}
      data-viewport-tier={mobileProfile.tier}
      data-garment-id={record.id}
      data-selected-region={selectedRegion ?? 'none'}
      data-body-color={regionColors?.body}
      data-collar-color={regionColors?.collar}
      data-sleeves-color={regionColors?.sleeves}
      data-body-material={regionMaterials?.body}
      data-collar-material={regionMaterials?.collar}
      data-sleeves-material={regionMaterials?.sleeves}
      data-body-roughness={regionPbr?.body ? regionPbr.body.roughness.toFixed(2) : undefined}
      data-collar-roughness={regionPbr?.collar ? regionPbr.collar.roughness.toFixed(2) : undefined}
      data-sleeves-roughness={
        regionPbr?.sleeves ? regionPbr.sleeves.roughness.toFixed(2) : undefined
      }
      data-body-texture={
        regionTextures?.body?.normal?.assetId ??
        regionTextures?.body?.baseColor?.assetId ??
        regionTextures?.body?.roughness?.assetId
      }
      data-collar-texture={
        regionTextures?.collar?.normal?.assetId ??
        regionTextures?.collar?.baseColor?.assetId ??
        regionTextures?.collar?.roughness?.assetId
      }
      data-sleeves-texture={
        regionTextures?.sleeves?.normal?.assetId ??
        regionTextures?.sleeves?.baseColor?.assetId ??
        regionTextures?.sleeves?.roughness?.assetId
      }
      data-pattern-asset={pattern?.assetId ?? 'none'}
      data-prints-count={prints ? String(prints.length) : '0'}
      data-visible-prints-count={prints ? String(prints.filter((p) => p.visible).length) : '0'}
      data-print-placement-mode={printPlacementActive ? 'active' : 'idle'}
      data-camera-view={cameraState.view}
      data-lighting-preset={lightingPreset}
      className={
        className ??
        `relative flex h-full min-h-[320px] w-full flex-1 touch-none overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-[420px]${printPlacementActive ? ' cursor-crosshair' : ''}`
      }
    >
      {webglReport.supported && diagnostic.status !== 'error' ? (
        <div className="absolute inset-0 h-full w-full">
          <CanvasErrorBoundary key={reloadNonce} onRenderError={handleRenderError}>
            <Canvas
              frameloop={isDocumentVisible ? 'demand' : 'never'}
              shadows={shadowsEnabled}
              dpr={[mobileProfile.dprRange[0], mobileProfile.dprRange[1]]}
              camera={{ position: [0, 0, cameraState.distance], fov: 35, near: 0.1, far: 50 }}
              gl={{
                antialias: mobileProfile.antialias,
                preserveDrawingBuffer: true,
                powerPreference: mobileProfile.powerPreference,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
              }}
              onCreated={({ gl }) => {
                const domElement = gl.domElement;
                canvasElementRef.current = domElement;
                onCaptureReady?.(() => captureCanvasPngDataUrl(canvasElementRef.current));

                contextLossCleanupRef.current?.();
                const onContextLost = (event: Event) => {
                  event.preventDefault();
                  setDiagnostic({
                    status: 'error',
                    code: 'WEBGL_CONTEXT_LOST',
                    errorKind: 'render-failure',
                    message: 'WebGL rendering context was lost. Try reloading the viewport.',
                  });
                };
                domElement.addEventListener('webglcontextlost', onContextLost);
                contextLossCleanupRef.current = () => {
                  domElement.removeEventListener('webglcontextlost', onContextLost);
                };
              }}
            >
              <GarmentCameraRig cameraState={cameraState} />
              <StudioLightingRig
                presetId={lightingPreset}
                shadowsEnabled={shadowsEnabled}
                shadowMapSizeOverride={mobileProfile.shadowMapSize}
              />
              <GarmentSceneContent
                record={record}
                assetUrl={assetUrl}
                selectedRegion={selectedRegion}
                regionColors={regionColors}
                regionMaterials={regionMaterials}
                regionPbr={regionPbr}
                regionTextures={regionTextures}
                pattern={pattern}
                patternAssets={patternAssets}
                prints={prints}
                printAssets={printAssets}
                printPlacementActive={printPlacementActive}
                onPlacePrintAtSurface={onPlacePrintAtSurface}
                onSelectRegion={onSelectRegion}
                loader={loader}
                onProgress={handleProgress}
                onLoaded={handleLoaded}
                onError={handleLoadError}
              />
            </Canvas>
          </CanvasErrorBoundary>
        </div>
      ) : null}

      {diagnostic.status !== 'ready' ? (
        <div
          role={diagnostic.status === 'loading' ? 'status' : 'alert'}
          className="absolute inset-0 flex items-center justify-center p-4 text-center"
        >
          <div className="flex flex-col items-center gap-2 rounded-card border border-border bg-surface-elevated px-4 py-3 text-xs text-foreground shadow-sm">
            <p className="font-display font-bold">{diagnostic.message}</p>
            {diagnostic.code ? (
              <p className="font-mono text-[11px] text-foreground-muted">{diagnostic.code}</p>
            ) : null}
            {diagnostic.status === 'error' ? (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-control items-center rounded-control border border-border bg-surface px-3 font-display text-xs font-bold text-foreground hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {retryLabel}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
