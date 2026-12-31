import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';

import {
  cameraStateToPosition,
  MAX_CAMERA_DISTANCE,
  MAX_POLAR_RAD,
  MIN_CAMERA_DISTANCE,
  MIN_POLAR_RAD,
  type CameraViewState,
} from './cameraPresets.ts';

export interface GarmentCameraRigProps {
  readonly cameraState: CameraViewState;
}

/**
 * R3F OrbitControls + deterministic preset sync (P06-T004, FR-STUDIO-001–002).
 * Updates camera view only — never mutates garment or saved design state.
 */
export function GarmentCameraRig({ cameraState }: GarmentCameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    const [x, y, z] = cameraStateToPosition(cameraState);
    camera.position.set(x, y, z);
    camera.lookAt(cameraState.target[0], cameraState.target[1], cameraState.target[2]);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.set(
        cameraState.target[0],
        cameraState.target[1],
        cameraState.target[2],
      );
      controlsRef.current.update();
    }
  }, [camera, cameraState]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={MIN_CAMERA_DISTANCE}
      maxDistance={MAX_CAMERA_DISTANCE}
      minPolarAngle={MIN_POLAR_RAD}
      maxPolarAngle={MAX_POLAR_RAD}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
    />
  );
}
