import type { Vec3Tuple } from '../models/index.ts';

export const LIGHTING_PRESET_IDS = [
  'studio-neutral',
  'warm-daylight',
  'soft-editorial',
  'high-contrast',
] as const;

export type LightingPresetId = (typeof LIGHTING_PRESET_IDS)[number];

export const DEFAULT_LIGHTING_PRESET_ID: LightingPresetId = 'studio-neutral';

export interface DirectionalLightSpec {
  readonly position: Vec3Tuple;
  readonly intensity: number;
  readonly color: string;
  readonly castShadow?: boolean;
}

export interface ShadowConfig {
  readonly enabled: boolean;
  readonly mapSize: number;
  readonly opacity: number;
  readonly blur: number;
  readonly bias: number;
}

export interface LightingPresetConfig {
  readonly id: LightingPresetId;
  readonly ambientColor: string;
  readonly ambientIntensity: number;
  readonly hemisphereSkyColor: string;
  readonly hemisphereGroundColor: string;
  readonly hemisphereIntensity: number;
  readonly keyLight: DirectionalLightSpec;
  readonly fillLight: DirectionalLightSpec;
  readonly rimLight: DirectionalLightSpec;
  readonly shadow: ShadowConfig;
}

export const STUDIO_LIGHTING_PRESETS: Readonly<Record<LightingPresetId, LightingPresetConfig>> = {
  'studio-neutral': {
    id: 'studio-neutral',
    ambientColor: '#ffffff',
    ambientIntensity: 0.55,
    hemisphereSkyColor: '#fefcfa',
    hemisphereGroundColor: '#e5ded5',
    hemisphereIntensity: 0.45,
    keyLight: { position: [2.5, 4.0, 3.8], intensity: 1.25, color: '#fffdf9', castShadow: true },
    fillLight: { position: [-3.0, 2.2, 2.4], intensity: 0.55, color: '#f4f0ec' },
    rimLight: { position: [0.0, 3.2, -3.5], intensity: 0.5, color: '#ffffff' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.28, blur: 2.4, bias: -0.0004 },
  },
  'warm-daylight': {
    id: 'warm-daylight',
    ambientColor: '#fff8ef',
    ambientIntensity: 0.6,
    hemisphereSkyColor: '#fff5e4',
    hemisphereGroundColor: '#dfd3c3',
    hemisphereIntensity: 0.5,
    keyLight: { position: [3.2, 4.2, 3.2], intensity: 1.35, color: '#fff2dc', castShadow: true },
    fillLight: { position: [-2.6, 2.0, 2.6], intensity: 0.45, color: '#f7eee2' },
    rimLight: { position: [-1.2, 2.8, -3.4], intensity: 0.45, color: '#ffe8c7' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.32, blur: 2.1, bias: -0.0004 },
  },
  'soft-editorial': {
    id: 'soft-editorial',
    ambientColor: '#f7f3ef',
    ambientIntensity: 0.78,
    hemisphereSkyColor: '#ffffff',
    hemisphereGroundColor: '#ece6df',
    hemisphereIntensity: 0.6,
    keyLight: { position: [1.8, 3.6, 4.0], intensity: 0.9, color: '#ffffff', castShadow: true },
    fillLight: { position: [-2.4, 2.6, 3.0], intensity: 0.7, color: '#faf7f4' },
    rimLight: { position: [0.5, 3.0, -3.2], intensity: 0.35, color: '#f7f3ef' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.18, blur: 3.0, bias: -0.0004 },
  },
  'high-contrast': {
    id: 'high-contrast',
    ambientColor: '#f2f0ed',
    ambientIntensity: 0.3,
    hemisphereSkyColor: '#ffffff',
    hemisphereGroundColor: '#c9c2b8',
    hemisphereIntensity: 0.25,
    keyLight: { position: [3.6, 4.5, 2.6], intensity: 1.75, color: '#ffffff', castShadow: true },
    fillLight: { position: [-3.2, 1.5, 1.8], intensity: 0.28, color: '#e8eef5' },
    rimLight: { position: [-1.5, 3.5, -3.6], intensity: 0.85, color: '#ffffff' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.42, blur: 1.7, bias: -0.0004 },
  },
};

export function isLightingPresetId(value: unknown): value is LightingPresetId {
  return typeof value === 'string' && (LIGHTING_PRESET_IDS as readonly string[]).includes(value);
}

export function getLightingPreset(
  id: LightingPresetId = DEFAULT_LIGHTING_PRESET_ID,
): LightingPresetConfig {
  return STUDIO_LIGHTING_PRESETS[id];
}

export function listLightingPresets(): readonly LightingPresetConfig[] {
  return LIGHTING_PRESET_IDS.map((id) => STUDIO_LIGHTING_PRESETS[id]);
}

export function cycleLightingPreset(current: LightingPresetId, step: 1 | -1 = 1): LightingPresetId {
  const index = LIGHTING_PRESET_IDS.indexOf(current);
  const nextIndex = (index + step + LIGHTING_PRESET_IDS.length) % LIGHTING_PRESET_IDS.length;
  return LIGHTING_PRESET_IDS[nextIndex] ?? DEFAULT_LIGHTING_PRESET_ID;
}

/** Keyboard alternative for cycling studio lighting presets (`l`/`L`/`[`/`]`). */
export function mapLightingKeyToPreset(
  key: string,
  current: LightingPresetId,
): LightingPresetId | null {
  if (key === 'l' || key === 'L' || key === ']') {
    return cycleLightingPreset(current, 1);
  }
  if (key === '[') {
    return cycleLightingPreset(current, -1);
  }
  return null;
}
