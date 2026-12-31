import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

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
 * R3F studio 3-point lighting rig + procedural Lightformer IBL environment + soft contact shadows
 * (P06-T005 / P06-T007 / P07-T004).
 * Provides realistic fabric weave shading and soft studio ground shadows with zero external HDRI fetches.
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
  const envIntensity =
    presetId === 'high-contrast' ? 0.38 : presetId === 'soft-editorial' ? 0.78 : 0.55;

  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={envIntensity}>
        {/* Angled raking overhead softbox to sculpt weave micro-shadows */}
        <Lightformer
          form="rect"
          intensity={1.7}
          color={preset.keyLight.color}
          position={[2.5, 5.5, 1.5]}
          target={[0, 0, 0]}
          scale={[6, 4, 1]}
        />
        {/* Side grazing key strip for crisp rib & piqué relief */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color={preset.keyLight.color}
          position={[6, 2.0, 2.0]}
          target={[0, 0, 0]}
          scale={[3, 6, 1]}
        />
        {/* Low cool opposing fill strip */}
        <Lightformer
          form="rect"
          intensity={0.65}
          color={preset.fillLight.color}
          position={[-6, 1.6, 1.5]}
          target={[0, 0, 0]}
          scale={[3.5, 5, 1]}
        />
        {/* Back rim ring for silhouette separation */}
        <Lightformer
          form="ring"
          intensity={1.5}
          color={preset.rimLight.color}
          position={[0, 2.6, -5]}
          target={[0, 0, 0]}
          scale={5}
        />
      </Environment>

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
        shadow-normalBias={0.015}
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
          position={[0, -0.82, 0]}
          opacity={preset.shadow.opacity}
          scale={3.4}
          blur={preset.shadow.blur}
          far={2.6}
          resolution={512}
          frames={1}
        />
      ) : null}
    </>
  );
}
