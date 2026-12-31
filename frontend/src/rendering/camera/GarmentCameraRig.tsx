import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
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

const TRANSITION_SPEED = 7;
const SETTLE_EPSILON = 0.002;

/**
 * R3F OrbitControls + smoothly damped preset sync (P06-T004/P06-T008, FR-STUDIO-001–002).
 * Supports CAD/Inventor-style navigation: pan by default, hold F4 + drag to orbit,
 * zoom-to-cursor on wheel, and smooth preset/perspective resets.
 * Updates camera view only — never mutates garment or saved design state.
 */
export function GarmentCameraRig({ cameraState }: GarmentCameraRigProps) {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const desiredPositionRef = useRef(new THREE.Vector3());
  const desiredTargetRef = useRef(new THREE.Vector3());
  const isTransitioningRef = useRef(false);
  const hasInitializedRef = useRef(false);
  const [isOrbitKeyHeld, setIsOrbitKeyHeld] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F4') {
        event.preventDefault();
        setIsOrbitKeyHeld(true);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'F4') {
        event.preventDefault();
        setIsOrbitKeyHeld(false);
      }
    };
    const handleBlur = () => setIsOrbitKeyHeld(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const [x, y, z] = cameraStateToPosition(cameraState);
    desiredPositionRef.current.set(x, y, z);
    desiredTargetRef.current.set(
      cameraState.target[0],
      cameraState.target[1],
      cameraState.target[2],
    );

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      camera.position.copy(desiredPositionRef.current);
      camera.lookAt(desiredTargetRef.current);
      camera.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTargetRef.current);
        controlsRef.current.update();
      }
      invalidate();
      return;
    }

    isTransitioningRef.current = true;
    invalidate();
  }, [camera, cameraState, invalidate]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current) return;

    const alpha = 1 - Math.exp(-TRANSITION_SPEED * Math.min(delta, 0.1));
    camera.position.lerp(desiredPositionRef.current, alpha);

    const controls = controlsRef.current;
    if (controls) {
      controls.target.lerp(desiredTargetRef.current, alpha);
      controls.update();
    } else {
      camera.lookAt(desiredTargetRef.current);
    }

    const posDelta = camera.position.distanceTo(desiredPositionRef.current);
    const targetDelta = controls ? controls.target.distanceTo(desiredTargetRef.current) : 0;

    if (posDelta < SETTLE_EPSILON && targetDelta < SETTLE_EPSILON) {
      camera.position.copy(desiredPositionRef.current);
      if (controls) {
        controls.target.copy(desiredTargetRef.current);
        controls.update();
      }
      isTransitioningRef.current = false;
    }

    invalidate();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      panSpeed={0.85}
      enableDamping
      dampingFactor={0.05}
      rotateSpeed={0.65}
      zoomSpeed={0.6}
      zoomToCursor
      screenSpacePanning
      minDistance={MIN_CAMERA_DISTANCE}
      maxDistance={MAX_CAMERA_DISTANCE}
      minPolarAngle={MIN_POLAR_RAD}
      maxPolarAngle={MAX_POLAR_RAD}
      mouseButtons={{
        LEFT: isOrbitKeyHeld ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.PAN,
        RIGHT: isOrbitKeyHeld ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
      }}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
