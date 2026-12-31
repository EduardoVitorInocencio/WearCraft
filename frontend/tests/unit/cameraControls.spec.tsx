import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  applyCameraCommand,
  applyCameraViewPreset,
  cameraStateToPosition,
  DEFAULT_CAMERA_STATE,
  GarmentSceneFacade,
  isViewSupported,
  mapCameraKeyToCommand,
  MAX_CAMERA_DISTANCE,
  MIN_CAMERA_DISTANCE,
  resetCameraState,
  rotateCamera,
  TSHIRT_REGISTRY_RECORD,
  zoomCamera,
  type CameraCommand,
  type GarmentRegistryRecord,
} from '../../src/rendering/index.ts';
import { useStudioSessionStore } from '../../src/store/index.ts';

describe('P06-T004 camera controls, rotation, zoom, front/back views, and reset', () => {
  it('rotates, zooms with strict clamping, switches front/back, and resets without mutating design state', () => {
    const beforeStore = useStudioSessionStore.getState();
    expect(beforeStore.revision).toBe(0);
    expect(beforeStore.isDirty).toBe(false);

    let state = DEFAULT_CAMERA_STATE;
    const frontPos = cameraStateToPosition(state);
    expect(frontPos[2]).toBeCloseTo(state.distance, 4);

    // Rotate right & left
    state = rotateCamera(state, 'right');
    expect(state.azimuthRad).toBeGreaterThan(0);
    state = rotateCamera(state, 'left');
    expect(state.azimuthRad).toBeCloseTo(0, 6);

    // Zoom in and out with bounds clamping
    for (let i = 0; i < 15; i += 1) {
      state = zoomCamera(state, 'in');
    }
    expect(state.distance).toBe(MIN_CAMERA_DISTANCE);

    for (let i = 0; i < 20; i += 1) {
      state = zoomCamera(state, 'out');
    }
    expect(state.distance).toBe(MAX_CAMERA_DISTANCE);

    // Switch to back view
    const backResult = applyCameraViewPreset(state, 'back', TSHIRT_REGISTRY_RECORD);
    expect(backResult.applied).toBe(true);
    expect(backResult.state.view).toBe('back');
    const backPos = cameraStateToPosition(backResult.state);
    expect(backPos[2]).toBeCloseTo(-backResult.state.distance, 4);

    // Reset returns to default front view
    const reset = resetCameraState();
    expect(reset).toEqual(DEFAULT_CAMERA_STATE);

    // Design session store must remain untouched
    const afterStore = useStudioSessionStore.getState();
    expect(afterStore.revision).toBe(0);
    expect(afterStore.isDirty).toBe(false);
    expect(afterStore.undoCount).toBe(0);
  });

  it('rejects unsupported view presets without mutating camera state', () => {
    const frontOnlyRecord: GarmentRegistryRecord = {
      ...TSHIRT_REGISTRY_RECORD,
      supportedViews: ['front'],
    };
    expect(isViewSupported(frontOnlyRecord, 'front')).toBe(true);
    expect(isViewSupported(frontOnlyRecord, 'back')).toBe(false);

    const rejected = applyCameraCommand(
      DEFAULT_CAMERA_STATE,
      { type: 'set-view', view: 'back' },
      frontOnlyRecord,
    );
    expect(rejected.applied).toBe(false);
    expect(rejected.reason).toBe('VIEW_UNSUPPORTED');
    expect(rejected.state).toBe(DEFAULT_CAMERA_STATE);
  });

  it('maps keyboard alternatives and dispatches commands from GarmentSceneFacade', async () => {
    expect(mapCameraKeyToCommand('ArrowLeft')).toEqual({ type: 'rotate', direction: 'left' });
    expect(mapCameraKeyToCommand('ArrowRight')).toEqual({ type: 'rotate', direction: 'right' });
    expect(mapCameraKeyToCommand('+')).toEqual({ type: 'zoom', direction: 'in' });
    expect(mapCameraKeyToCommand('-')).toEqual({ type: 'zoom', direction: 'out' });
    expect(mapCameraKeyToCommand('1')).toEqual({ type: 'set-view', view: 'front' });
    expect(mapCameraKeyToCommand('2')).toEqual({ type: 'set-view', view: 'back' });
    expect(mapCameraKeyToCommand('r')).toEqual({ type: 'reset' });
    expect(mapCameraKeyToCommand('x')).toBeNull();

    const user = userEvent.setup();
    const commands: CameraCommand[] = [];
    const onCameraCommand = vi.fn((cmd: CameraCommand) => commands.push(cmd));

    const { container } = render(
      <GarmentSceneFacade
        onCameraCommand={onCameraCommand}
        checkWebGL={() => ({ supported: false, version: null, reason: 'No WebGL in jsdom' })}
      />,
    );

    const viewportRoot = container.firstElementChild as HTMLElement;
    viewportRoot.focus();
    await user.keyboard('{ArrowRight}{ArrowLeft}2+0');

    expect(commands).toEqual([
      { type: 'rotate', direction: 'right' },
      { type: 'rotate', direction: 'left' },
      { type: 'set-view', view: 'back' },
      { type: 'zoom', direction: 'in' },
      { type: 'reset' },
    ]);
  });
});
