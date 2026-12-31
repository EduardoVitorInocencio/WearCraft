import type { GarmentRegistryRecord, GarmentViewSide, Vec3Tuple } from '../models/index.ts';

export const MIN_CAMERA_DISTANCE = 0.65;
export const MAX_CAMERA_DISTANCE = 4.2;
export const DEFAULT_CAMERA_DISTANCE = 2.6;
export const MIN_POLAR_RAD = Math.PI / 4;
export const MAX_POLAR_RAD = (3 * Math.PI) / 4;
export const DEFAULT_POLAR_RAD = Math.PI / 2;
export const DEFAULT_ROTATE_STEP_RAD = Math.PI / 8;
export const DEFAULT_ZOOM_STEP = 0.35;

export interface CameraViewState {
  readonly view: GarmentViewSide;
  readonly azimuthRad: number;
  readonly polarRad: number;
  readonly distance: number;
  readonly target: Vec3Tuple;
}

export type CameraCommand =
  | { readonly type: 'rotate'; readonly direction: 'left' | 'right' }
  | { readonly type: 'zoom'; readonly direction: 'in' | 'out' }
  | { readonly type: 'set-view'; readonly view: GarmentViewSide }
  | { readonly type: 'reset' };

export interface CameraViewTransitionResult {
  readonly applied: boolean;
  readonly state: CameraViewState;
  readonly reason?: 'VIEW_UNSUPPORTED';
}

export const DEFAULT_CAMERA_STATE: CameraViewState = {
  view: 'front',
  azimuthRad: 0,
  polarRad: DEFAULT_POLAR_RAD,
  distance: DEFAULT_CAMERA_DISTANCE,
  target: [0, 0, 0],
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeAngleRad(angle: number): number {
  let next = angle;
  while (next > Math.PI) next -= Math.PI * 2;
  while (next < -Math.PI) next += Math.PI * 2;
  return next;
}

export function isViewSupported(record: GarmentRegistryRecord, view: GarmentViewSide): boolean {
  return record.supportedViews.includes(view);
}

export function applyCameraViewPreset(
  state: CameraViewState,
  view: GarmentViewSide,
  record: GarmentRegistryRecord,
): CameraViewTransitionResult {
  if (!isViewSupported(record, view)) {
    return { applied: false, state, reason: 'VIEW_UNSUPPORTED' };
  }

  return {
    applied: true,
    state: {
      ...state,
      view,
      azimuthRad: view === 'back' ? Math.PI : 0,
      polarRad: DEFAULT_POLAR_RAD,
      target: [0, 0, 0],
    },
  };
}

export function rotateCamera(
  state: CameraViewState,
  direction: 'left' | 'right',
  stepRad = DEFAULT_ROTATE_STEP_RAD,
): CameraViewState {
  const delta = direction === 'right' ? stepRad : -stepRad;
  const azimuthRad = normalizeAngleRad(state.azimuthRad + delta);
  const view: GarmentViewSide = Math.abs(azimuthRad) > Math.PI / 2 ? 'back' : 'front';
  return {
    ...state,
    view,
    azimuthRad,
  };
}

export function zoomCamera(
  state: CameraViewState,
  direction: 'in' | 'out',
  step = DEFAULT_ZOOM_STEP,
): CameraViewState {
  const delta = direction === 'in' ? -step : step;
  return {
    ...state,
    distance: clamp(state.distance + delta, MIN_CAMERA_DISTANCE, MAX_CAMERA_DISTANCE),
  };
}

export function resetCameraState(): CameraViewState {
  return { ...DEFAULT_CAMERA_STATE };
}

export function applyCameraCommand(
  state: CameraViewState,
  command: CameraCommand,
  record: GarmentRegistryRecord,
): CameraViewTransitionResult {
  switch (command.type) {
    case 'rotate':
      return { applied: true, state: rotateCamera(state, command.direction) };
    case 'zoom':
      return { applied: true, state: zoomCamera(state, command.direction) };
    case 'set-view':
      return applyCameraViewPreset(state, command.view, record);
    case 'reset':
      return { applied: true, state: resetCameraState() };
  }
}

/** Converts spherical camera state around `target` into Cartesian `[x, y, z]` coordinates. */
export function cameraStateToPosition(state: CameraViewState): Vec3Tuple {
  const sinPolar = Math.sin(state.polarRad);
  const x = state.target[0] + state.distance * sinPolar * Math.sin(state.azimuthRad);
  const y = state.target[1] + state.distance * Math.cos(state.polarRad);
  const z = state.target[2] + state.distance * sinPolar * Math.cos(state.azimuthRad);
  return [x, y, z];
}

/** Keyboard alternative for pointer orbit/zoom/view controls (WCAG 2.2 AA). */
export function mapCameraKeyToCommand(key: string): CameraCommand | null {
  switch (key) {
    case 'ArrowLeft':
      return { type: 'rotate', direction: 'left' };
    case 'ArrowRight':
      return { type: 'rotate', direction: 'right' };
    case '+':
    case '=':
      return { type: 'zoom', direction: 'in' };
    case '-':
    case '_':
      return { type: 'zoom', direction: 'out' };
    case '1':
      return { type: 'set-view', view: 'front' };
    case '2':
      return { type: 'set-view', view: 'back' };
    case '0':
    case 'r':
    case 'R':
    case 'f':
    case 'F':
      return { type: 'reset' };
    default:
      return null;
  }
}
