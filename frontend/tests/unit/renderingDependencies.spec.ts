import { OrbitControls, useGLTF } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

import pkg from '../../package.json';

describe('P06-T002 rendering engine dependencies', () => {
  it('declares Three.js, React Three Fiber, Drei, and @types/three in frontend/package.json', () => {
    expect(pkg.dependencies.three).toBeTruthy();
    expect(pkg.dependencies['@react-three/fiber']).toBeTruthy();
    expect(pkg.dependencies['@react-three/drei']).toBeTruthy();
    expect(pkg.devDependencies['@types/three']).toBeTruthy();
  });

  it('imports compatible Three.js, R3F, and Drei exports cleanly', () => {
    const revision = Number.parseInt(THREE.REVISION, 10);
    expect(Number.isFinite(revision)).toBe(true);
    expect(revision).toBeGreaterThanOrEqual(156);

    const vec = new THREE.Vector3(1, 2, 3);
    expect(vec.length()).toBeGreaterThan(0);
    expect(Canvas).toBeDefined();
    expect(OrbitControls).toBeDefined();
    expect(typeof useGLTF).toBe('function');
  });
});
