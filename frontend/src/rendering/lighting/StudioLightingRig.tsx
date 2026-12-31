import { ContactShadows } from '@react-three/drei';

import {
  DEFAULT_LIGHTING_PRESET_ID,
  getLightingPreset,
  type LightingPresetId,
} from './lightingPresets.ts';

export interface StudioLightingRigProps {
  readonly presetId?: LightingPresetId;
  readonly shadowsEnabled?: boolean;
  readonly shadowMapSizeOverride?: number;
}

/**
 * R3F studio 3-point lighting rig + soft contact shadows (P06-T005 / P06-T007).
 * Preset changes alter viewport illumination only — never mutating garment or saved design state.
 */
export function StudioLightingRig({
  presetId = DEFAULT_LIGHTING_PRESET_ID,
  shadowsEnabled = true,
  shadowMapSizeOverride,
}: StudioLightingRigProps) {
  const preset = getLightingPreset(presetId);
  const renderShadows = shadowsEnabled && preset.shadow.enabled;
  const shadowMapSize = shadowMapSizeOverride ?? preset.shadow.mapSize;

  return (
    <>
      <ambientLight color={preset.ambientColor} intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemisphereSkyColor, preset.hemisphereGroundColor, preset.hemisphereIntensity]}
      />
      <directionalLight
        position={preset.keyLight.position}
        intensity={preset.keyLight.intensity}
        color={preset.keyLight.color}
        castShadow={renderShadows && Boolean(preset.keyLight.castShadow)}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={preset.shadow.bias}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-1.8}
        shadow-camera-right={1.8}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.8}
      />
      <directionalLight
        position={preset.fillLight.position}
        intensity={preset.fillLight.intensity}
        color={preset.fillLight.color}
      />
      <directionalLight
        position={preset.rimLight.position}
        intensity={preset.rimLight.intensity}
        color={preset.rimLight.color}
      />
      {renderShadows ? (
        <ContactShadows
          position={[0, -0.84, 0]}
          opacity={preset.shadow.opacity}
          scale={2.8}
          blur={preset.shadow.blur}
          far={2.2}
        />
      ) : null}
    </>
  );
}
