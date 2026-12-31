import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';

import type { GarmentPrintLayer } from '../../features/customization/printCustomization.ts';
import type { PrintPosition } from '../../types/api.ts';
import type { PreparedGarmentModel } from '../models/index.ts';

const FRONT_BODY_MESH_NAMES = new Set(['Object_10', 'Object_11', 'Object_12']);
const BACK_BODY_MESH_NAMES = new Set(['Object_14', 'Object_15', 'Object_16']);

const PRINTABLE_SPAN_X_RATIO = 0.42;
const PRINTABLE_SPAN_Y_RATIO = 0.42;
const ANCHOR_Y_BIAS_RATIO = 0.04;
const SURFACE_NORMAL_OFFSET_METERS = 0.0014;

export interface DecalPlacementSpec {
  readonly position: THREE.Vector3;
  readonly orientation: THREE.Euler;
  readonly size: THREE.Vector3;
  readonly targetMeshes: readonly THREE.Mesh[];
}

export interface SurfacePrintHit {
  readonly position: PrintPosition;
  readonly offsetX: number;
  readonly offsetY: number;
}

function getTargetSideMeshes(
  model: PreparedGarmentModel,
  side: 'front' | 'back',
): readonly THREE.Mesh[] {
  const bodyMeshes = model.regionMeshes.body ?? [];
  if (bodyMeshes.length === 0) return [];
  const sideSet = side === 'front' ? FRONT_BODY_MESH_NAMES : BACK_BODY_MESH_NAMES;
  const sideMeshes = bodyMeshes.filter((mesh) => sideSet.has(mesh.name));
  return sideMeshes.length > 0 ? sideMeshes : bodyMeshes;
}

function computeSideBounds(
  model: PreparedGarmentModel,
  targetMeshes: readonly THREE.Mesh[],
): { readonly box: THREE.Box3; readonly center: THREE.Vector3; readonly size: THREE.Vector3 } {
  model.root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  for (const mesh of targetMeshes) {
    box.expandByObject(mesh);
  }
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  return { box, center, size };
}

/**
 * Converts a 3D world-space click point on the T-shirt into normalized printable coordinates
 * (`front_center` or `back_center` + `offsetX`/`offsetY` in `[-1, 1]`).
 */
export function resolvePrintOffsetFromWorldPoint(
  model: PreparedGarmentModel,
  worldPoint: THREE.Vector3,
  meshName?: string,
): SurfacePrintHit {
  let side: 'front' | 'back';
  if (meshName && FRONT_BODY_MESH_NAMES.has(meshName)) {
    side = 'front';
  } else if (meshName && BACK_BODY_MESH_NAMES.has(meshName)) {
    side = 'back';
  } else {
    const modelCenter = new THREE.Vector3();
    model.boundingBox.getCenter(modelCenter);
    side = worldPoint.z >= modelCenter.z ? 'front' : 'back';
  }

  const targetMeshes = getTargetSideMeshes(model, side);
  if (targetMeshes.length === 0) {
    return {
      position: side === 'back' ? 'back_center' : 'front_center',
      offsetX: 0,
      offsetY: 0,
    };
  }

  const { center, size } = computeSideBounds(model, targetMeshes);
  const halfSpanX = Math.max(0.01, size.x * PRINTABLE_SPAN_X_RATIO);
  const halfSpanY = Math.max(0.01, size.y * PRINTABLE_SPAN_Y_RATIO);
  const anchorY = center.y + size.y * ANCHOR_Y_BIAS_RATIO;

  const rawOffsetX =
    side === 'front'
      ? (worldPoint.x - center.x) / halfSpanX
      : (center.x - worldPoint.x) / halfSpanX;
  const rawOffsetY = (worldPoint.y - anchorY) / halfSpanY;

  const clampAndRound = (v: number): number =>
    Math.round(THREE.MathUtils.clamp(v, -1, 1) * 100) / 100;

  return {
    position: side === 'back' ? 'back_center' : 'front_center',
    offsetX: clampAndRound(rawOffsetX),
    offsetY: clampAndRound(rawOffsetY),
  };
}

/**
 * Resolves the 3D decal projection box and target torso meshes for `front_center` or
 * `back_center` (plus normalized `offsetX`/`offsetY`) from the normalized `PreparedGarmentModel`.
 * Raycasts onto the curved torso surface so decals follow the exact chest/back contour.
 */
export function resolveDecalPlacement(
  model: PreparedGarmentModel,
  print: GarmentPrintLayer,
): DecalPlacementSpec | null {
  const side = print.position === 'back_center' ? 'back' : 'front';
  const anchor = model.record.printAnchors.find((candidate) => candidate.side === side);
  if (!anchor) return null;

  const targetMeshes = getTargetSideMeshes(model, side);
  if (targetMeshes.length === 0) return null;

  const { box: sideBox, center, size: boundsSize } = computeSideBounds(model, targetMeshes);
  const halfSpanX = Math.max(0.01, boundsSize.x * PRINTABLE_SPAN_X_RATIO);
  const halfSpanY = Math.max(0.01, boundsSize.y * PRINTABLE_SPAN_Y_RATIO);
  const anchorY = center.y + boundsSize.y * ANCHOR_Y_BIAS_RATIO;

  const offsetX = Number.isFinite(print.offsetX) ? print.offsetX : 0;
  const offsetY = Number.isFinite(print.offsetY) ? print.offsetY : 0;

  const targetX =
    side === 'front' ? center.x + offsetX * halfSpanX : center.x - offsetX * halfSpanX;
  const targetY = anchorY + offsetY * halfSpanY;
  const outwardDir = new THREE.Vector3(0, 0, side === 'front' ? 1 : -1);
  const rotationRad = THREE.MathUtils.degToRad(print.rotation);

  // Raycast from outside the garment toward (targetX, targetY) to land on the exact curved cloth surface
  const rayOrigin = new THREE.Vector3(
    targetX,
    targetY,
    side === 'front' ? sideBox.max.z + 0.6 : sideBox.min.z - 0.6,
  );
  const rayDirection = outwardDir.clone().negate();
  const raycaster = new THREE.Raycaster(rayOrigin, rayDirection, 0.01, 2.0);
  const hits = raycaster.intersectObjects(targetMeshes as THREE.Mesh[], false);

  let position: THREE.Vector3;
  let orientation: THREE.Euler;

  const firstHit = hits[0];
  const hitFace = firstHit?.face;
  if (firstHit && hitFace) {
    position = firstHit.point.clone();

    const normalMatrix = new THREE.Matrix3().getNormalMatrix(firstHit.object.matrixWorld);
    const worldNormal = hitFace.normal.clone().applyMatrix3(normalMatrix).normalize();
    if (worldNormal.dot(outwardDir) < 0) {
      worldNormal.negate();
    }
    // Blend surface normal with outward axis to avoid harsh skew on steep folds
    const blendedNormal = worldNormal.lerp(outwardDir, 0.35).normalize();

    const projector = new THREE.Object3D();
    projector.position.copy(position);
    projector.lookAt(position.clone().add(blendedNormal));
    projector.rotateZ(rotationRad);
    orientation = projector.rotation.clone();
  } else {
    const surfaceZ = side === 'front' ? sideBox.max.z : sideBox.min.z;
    position = new THREE.Vector3(targetX, targetY, surfaceZ);
    orientation =
      side === 'front'
        ? new THREE.Euler(0, 0, rotationRad)
        : new THREE.Euler(0, Math.PI, rotationRad);
  }

  const baseWidth = Math.max(0.28, boundsSize.x * 0.42);
  const baseHeight = baseWidth;
  const depth = Math.max(0.28, boundsSize.z * 1.15);
  const size = new THREE.Vector3(baseWidth * print.scale, baseHeight * print.scale, depth);

  return {
    position,
    orientation,
    size,
    targetMeshes,
  };
}

/**
 * Nudges projected decal vertices slightly outward along their vertex normals so the
 * decal sits cleanly above the cloth surface without GPU-dependent z-fighting.
 */
function applySurfaceNormalOffset(geometry: THREE.BufferGeometry, offsetMeters: number): void {
  const posAttr = geometry.getAttribute('position');
  const normAttr = geometry.getAttribute('normal');
  if (!posAttr || !normAttr) return;

  for (let i = 0; i < posAttr.count; i += 1) {
    posAttr.setXYZ(
      i,
      posAttr.getX(i) + normAttr.getX(i) * offsetMeters,
      posAttr.getY(i) + normAttr.getY(i) * offsetMeters,
      posAttr.getZ(i) + normAttr.getZ(i) * offsetMeters,
    );
  }
  posAttr.needsUpdate = true;
}

/**
 * Builds projected `DecalGeometry` meshes onto the target torso meshes for a localized print.
 * Caller owns the returned group and must call `dispose()` on cleanup.
 */
export function buildLocalizedDecalGroup(
  model: PreparedGarmentModel,
  print: GarmentPrintLayer,
  texture: THREE.Texture,
): { readonly group: THREE.Group; readonly dispose: () => void } | null {
  if (!print.visible) return null;

  const spec = resolveDecalPlacement(model, print);
  if (!spec) return null;

  const group = new THREE.Group();
  group.name = `garment-decal:${print.id}`;

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.01,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -10,
    polygonOffsetUnits: -10,
    roughness: 0.72,
    metalness: 0.0,
    envMapIntensity: 0.6,
  });

  const geometries: THREE.BufferGeometry[] = [];

  for (const targetMesh of spec.targetMeshes) {
    targetMesh.updateMatrixWorld(true);
    const decalGeo = new DecalGeometry(targetMesh, spec.position, spec.orientation, spec.size);
    const positionAttr = decalGeo.getAttribute('position');
    if (!positionAttr || positionAttr.count === 0) {
      decalGeo.dispose();
      continue;
    }
    applySurfaceNormalOffset(decalGeo, SURFACE_NORMAL_OFFSET_METERS);
    geometries.push(decalGeo);
    const decalMesh = new THREE.Mesh(decalGeo, material);
    decalMesh.name = `decal-mesh:${print.id}:${targetMesh.name}`;
    decalMesh.renderOrder = 10;
    decalMesh.raycast = () => undefined;
    group.add(decalMesh);
  }

  const dispose = (): void => {
    for (const geo of geometries) {
      geo.dispose();
    }
    material.dispose();
  };

  return { group, dispose };
}

export function getSupportedPrintPositions(model: PreparedGarmentModel): readonly PrintPosition[] {
  const positions: PrintPosition[] = [];
  if (model.record.printAnchors.some((a) => a.side === 'front')) {
    positions.push('front_center');
  }
  if (model.record.printAnchors.some((a) => a.side === 'back')) {
    positions.push('back_center');
  }
  return positions;
}
