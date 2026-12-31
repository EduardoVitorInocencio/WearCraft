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
    ambientIntensity: 0.16,
    hemisphereSkyColor: '#fefcfa',
    hemisphereGroundColor: '#cfc5b8',
    hemisphereIntensity: 0.28,
    keyLight: { position: [4.8, 3.4, 2.2], intensity: 1.95, color: '#fffdf8', castShadow: true },
    fillLight: { position: [-4.4, 1.4, 1.6], intensity: 0.42, color: '#eef2f7' },
    rimLight: { position: [-1.2, 3.0, -4.2], intensity: 0.95, color: '#ffffff' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.52, blur: 2.0, bias: -0.0004 },
  },
  'warm-daylight': {
    id: 'warm-daylight',
    ambientColor: '#fff8ef',
    ambientIntensity: 0.18,
    hemisphereSkyColor: '#fff4e0',
    hemisphereGroundColor: '#c9b9a3',
    hemisphereIntensity: 0.3,
    keyLight: { position: [5.0, 3.6, 1.9], intensity: 2.05, color: '#ffeacc', castShadow: true },
    fillLight: { position: [-4.2, 1.4, 1.8], intensity: 0.36, color: '#f5e8d8' },
    rimLight: { position: [-1.6, 2.8, -4.0], intensity: 0.85, color: '#ffe2b8' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.54, blur: 1.85, bias: -0.0004 },
  },
  'soft-editorial': {
    id: 'soft-editorial',
    ambientColor: '#f7f3ef',
    ambientIntensity: 0.32,
    hemisphereSkyColor: '#ffffff',
    hemisphereGroundColor: '#ddd5ca',
    hemisphereIntensity: 0.4,
    keyLight: { position: [3.8, 3.4, 3.0], intensity: 1.45, color: '#ffffff', castShadow: true },
    fillLight: { position: [-3.6, 2.2, 2.4], intensity: 0.58, color: '#faf7f4' },
    rimLight: { position: [0.8, 3.0, -3.6], intensity: 0.65, color: '#f7f3ef' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.38, blur: 2.6, bias: -0.0004 },
  },
  'high-contrast': {
    id: 'high-contrast',
    ambientColor: '#f2f0ed',
    ambientIntensity: 0.1,
    hemisphereSkyColor: '#ffffff',
    hemisphereGroundColor: '#b0a79b',
    hemisphereIntensity: 0.15,
    keyLight: { position: [5.2, 3.8, 1.6], intensity: 2.35, color: '#ffffff', castShadow: true },
    fillLight: { position: [-4.5, 1.2, 1.2], intensity: 0.18, color: '#dfe9f7' },
    rimLight: { position: [-2.0, 3.4, -3.8], intensity: 1.25, color: '#ffffff' },
    shadow: { enabled: true, mapSize: 1024, opacity: 0.62, blur: 1.5, bias: -0.0004 },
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
