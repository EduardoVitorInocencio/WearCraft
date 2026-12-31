import { Canvas } from '@react-three/fiber';
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import {
  DEFAULT_CAMERA_STATE,
  GarmentCameraRig,
  mapCameraKeyToCommand,
  type CameraCommand,
  type CameraViewState,
} from '../camera/index.ts';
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
  type GarmentType,
  type PreparedGarmentModel,
} from '../models/index.ts';
import { GarmentSceneContent, type GarmentLoaderFn } from './GarmentSceneContent.tsx';
import { detectWebGLSupport, type WebGLCapabilityReport } from './rendererCapabilities.ts';

export type SceneFacadeStatus = 'loading' | 'ready' | 'error' | 'unsupported-webgl';

export interface SceneDiagnosticState {
  readonly status: SceneFacadeStatus;
  readonly message: string;
  readonly code?: string;
}

export interface GarmentSceneFacadeProps {
  readonly garmentType?: GarmentType;
  readonly assetUrlOverride?: string;
  readonly cameraState?: CameraViewState;
  readonly onCameraCommand?: (command: CameraCommand) => void;
  readonly lightingPreset?: LightingPresetId;
  readonly shadowsEnabled?: boolean;
  readonly onLightingPresetChange?: (preset: LightingPresetId) => void;
  readonly checkWebGL?: () => WebGLCapabilityReport;
  readonly loader?: GarmentLoaderFn;
  readonly onDiagnosticChange?: (diagnostic: SceneDiagnosticState) => void;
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
 * Accepts only serializable props and emits visible diagnostics for loading, missing asset,
 * unsupported WebGL, and runtime render failure states.
 */
export function GarmentSceneFacade({
  garmentType = 'tshirt',
  assetUrlOverride,
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraCommand,
  lightingPreset = DEFAULT_LIGHTING_PRESET_ID,
  shadowsEnabled = true,
  onLightingPresetChange,
  checkWebGL = detectWebGLSupport,
  loader,
  onDiagnosticChange,
  className,
}: GarmentSceneFacadeProps) {
  const record = useMemo(() => getActiveGarmentRecord(garmentType), [garmentType]);
  const assetUrl = assetUrlOverride ?? resolveModelAssetUrl(record);
  const webglReport = useMemo(() => checkWebGL(), [checkWebGL]);

  const [diagnostic, setDiagnostic] = useState<SceneDiagnosticState>(() =>
    webglReport.supported
      ? { status: 'loading', message: `Loading ${record.modelAssetId}...` }
      : {
          status: 'unsupported-webgl',
          code: 'WEBGL_UNSUPPORTED',
          message: webglReport.reason ?? 'WebGL is not supported in this browser.',
        },
  );

  useEffect(() => {
    onDiagnosticChange?.(diagnostic);
  }, [diagnostic, onDiagnosticChange]);

  const handleLoaded = useCallback((model: PreparedGarmentModel) => {
    setDiagnostic({
      status: 'ready',
      message: `Loaded ${model.record.modelAssetId} (${model.validation.supportedRegions.join(', ')}).`,
    });
  }, []);

  const handleLoadError = useCallback((error: GarmentLoadError) => {
    setDiagnostic({
      status: 'error',
      code: error.code,
      message: error.message,
    });
  }, []);

  const handleRenderError = useCallback((error: Error) => {
    setDiagnostic({
      status: 'error',
      code: 'RENDER_FAILURE',
      message: error.message || '3D viewport encountered a rendering error.',
    });
  }, []);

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
      data-garment-id={record.id}
      data-camera-view={cameraState.view}
      data-lighting-preset={lightingPreset}
      className={
        className ??
        'relative h-full min-h-[360px] w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      }
    >
      {webglReport.supported && diagnostic.status !== 'error' ? (
        <CanvasErrorBoundary onRenderError={handleRenderError}>
          <Canvas
            shadows={shadowsEnabled}
            dpr={[1, 2]}
            camera={{ position: [0, 0, cameraState.distance], fov: 35, near: 0.1, far: 50 }}
            gl={{ antialias: true, preserveDrawingBuffer: true }}
          >
            <GarmentCameraRig cameraState={cameraState} />
            <StudioLightingRig presetId={lightingPreset} shadowsEnabled={shadowsEnabled} />
            <GarmentSceneContent
              record={record}
              assetUrl={assetUrl}
              loader={loader}
              onLoaded={handleLoaded}
              onError={handleLoadError}
            />
          </Canvas>
        </CanvasErrorBoundary>
      ) : null}

      {diagnostic.status !== 'ready' ? (
        <div
          role={diagnostic.status === 'loading' ? 'status' : 'alert'}
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center"
        >
          <div className="rounded-card border border-border bg-surface-elevated px-4 py-3 text-xs text-foreground shadow-sm">
            <p className="font-display font-bold">{diagnostic.message}</p>
            {diagnostic.code ? (
              <p className="mt-1 font-mono text-[11px] text-foreground-muted">{diagnostic.code}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
