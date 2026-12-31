import { Canvas } from '@react-three/fiber';
import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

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

  return (
    <div
      data-scene-status={diagnostic.status}
      data-garment-id={record.id}
      className={className ?? 'relative h-full min-h-[360px] w-full overflow-hidden'}
    >
      {webglReport.supported && diagnostic.status !== 'error' ? (
        <CanvasErrorBoundary onRenderError={handleRenderError}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 2.6], fov: 35, near: 0.1, far: 50 }}
            gl={{ antialias: true, preserveDrawingBuffer: true }}
          >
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
