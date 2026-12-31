/**
 * Browser WebGL capability detection for the rendering facade (P06-T003, FR-STUDIO-001).
 * Safely degrades in headless/jsdom or WebGL-disabled environments without throwing.
 */

export interface WebGLCapabilityReport {
  readonly supported: boolean;
  readonly version: 'webgl2' | 'webgl1' | null;
  readonly reason?: string;
}

export type SceneFacadeStatus = 'loading' | 'ready' | 'error' | 'unsupported-webgl';

export type SceneErrorKind =
  'missing-asset' | 'load-failure' | 'unsupported-webgl' | 'render-failure';

export interface SceneDiagnosticState {
  readonly status: SceneFacadeStatus;
  readonly message: string;
  readonly code?: string;
  readonly errorKind?: SceneErrorKind;
  readonly progress?: number;
}

export function classifySceneError(code?: string): SceneErrorKind {
  switch (code) {
    case 'ASSET_NOT_FOUND':
      return 'missing-asset';
    case 'WEBGL_UNSUPPORTED':
      return 'unsupported-webgl';
    case 'RENDER_FAILURE':
    case 'WEBGL_CONTEXT_LOST':
      return 'render-failure';
    default:
      return 'load-failure';
  }
}

export function detectWebGLSupport(
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
): WebGLCapabilityReport {
  if (!doc || typeof doc.createElement !== 'function') {
    return {
      supported: false,
      version: null,
      reason: 'Document environment is unavailable for WebGL context creation.',
    };
  }

  try {
    const canvas = doc.createElement('canvas');
    if (typeof canvas.getContext !== 'function') {
      return {
        supported: false,
        version: null,
        reason: 'Canvas 2D/WebGL context API is unavailable.',
      };
    }

    const webgl2 = canvas.getContext('webgl2');
    if (webgl2) {
      return { supported: true, version: 'webgl2' };
    }

    const webgl1 = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
    if (webgl1) {
      return { supported: true, version: 'webgl1' };
    }

    return {
      supported: false,
      version: null,
      reason: 'Browser did not provide a WebGL2 or WebGL1 rendering context.',
    };
  } catch (error) {
    return {
      supported: false,
      version: null,
      reason: error instanceof Error ? error.message : 'WebGL context probe threw an error.',
    };
  }
}
