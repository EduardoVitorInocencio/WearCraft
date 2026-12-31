/**
 * Mobile and responsive WebGL rendering profile (P06-T007, FR-STUDIO-001, FR-UX-001).
 * Bounds DPR, shadow map resolution, and touch-action behavior on mobile/low-memory
 * devices while preserving desktop visual quality.
 */

export type ViewportTier = 'mobile' | 'tablet' | 'desktop';

export interface MobileRenderingProfileInput {
  readonly viewportWidth: number;
  readonly coarsePointer?: boolean;
  readonly deviceMemoryGb?: number;
  readonly hardwareConcurrency?: number;
}

export interface MobileRenderingProfile {
  readonly tier: ViewportTier;
  readonly isTouchPreferred: boolean;
  readonly dprRange: readonly [number, number];
  readonly shadowMapSize: number;
  readonly antialias: boolean;
  readonly powerPreference: WebGLPowerPreference;
  readonly touchAction: 'none' | 'auto';
  readonly minHeightPx: number;
}

export const MOBILE_VIEWPORT_MAX_PX = 767;
export const TABLET_VIEWPORT_MAX_PX = 1023;

export function resolveViewportTier(viewportWidth: number): ViewportTier {
  if (viewportWidth <= MOBILE_VIEWPORT_MAX_PX) return 'mobile';
  if (viewportWidth <= TABLET_VIEWPORT_MAX_PX) return 'tablet';
  return 'desktop';
}

export function resolveMobileRenderingProfile(
  input: MobileRenderingProfileInput,
): MobileRenderingProfile {
  const tier = resolveViewportTier(input.viewportWidth);
  const isTouchPreferred = Boolean(input.coarsePointer) || tier === 'mobile';
  const isLowMemoryMobile =
    tier === 'mobile' &&
    ((typeof input.deviceMemoryGb === 'number' && input.deviceMemoryGb <= 2) ||
      (typeof input.hardwareConcurrency === 'number' && input.hardwareConcurrency <= 2));

  if (tier === 'mobile') {
    return {
      tier,
      isTouchPreferred,
      dprRange: isLowMemoryMobile ? [1, 1.25] : [1, 1.5],
      shadowMapSize: 512,
      antialias: !isLowMemoryMobile,
      powerPreference: 'default',
      touchAction: 'none',
      minHeightPx: 320,
    };
  }

  if (tier === 'tablet') {
    return {
      tier,
      isTouchPreferred,
      dprRange: [1, 1.75],
      shadowMapSize: 1024,
      antialias: true,
      powerPreference: 'default',
      touchAction: 'none',
      minHeightPx: 420,
    };
  }

  return {
    tier,
    isTouchPreferred,
    dprRange: [1, 2],
    shadowMapSize: 1024,
    antialias: true,
    powerPreference: 'high-performance',
    touchAction: 'none',
    minHeightPx: 420,
  };
}
