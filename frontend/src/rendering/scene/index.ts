export {
  GarmentSceneContent,
  type GarmentLoaderFn,
  type GarmentSceneContentProps,
} from './GarmentSceneContent.tsx';
export { GarmentSceneFacade, type GarmentSceneFacadeProps } from './GarmentSceneFacade.tsx';
export {
  MOBILE_VIEWPORT_MAX_PX,
  resolveMobileRenderingProfile,
  resolveViewportTier,
  TABLET_VIEWPORT_MAX_PX,
  type MobileRenderingProfile,
  type MobileRenderingProfileInput,
  type ViewportTier,
} from './mobileRenderingProfile.ts';
export {
  classifySceneError,
  detectWebGLSupport,
  type SceneDiagnosticState,
  type SceneErrorKind,
  type SceneFacadeStatus,
  type WebGLCapabilityReport,
} from './rendererCapabilities.ts';
export {
  captureCanvasPngDataUrl,
  createResourceDisposalRegistry,
  disposeMaterialWithTextures,
  disposeObject3DResources,
  type DisposableResource,
  type DisposalSummary,
  type ResourceDisposalRegistry,
} from './resourceDisposal.ts';
