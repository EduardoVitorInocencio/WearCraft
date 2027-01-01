import {
  COLOR_CUSTOMIZATION_REGIONS,
  STRICT_HEX_COLOR_PATTERN,
} from '../features/customization/colorCustomization.ts';
import { CATALOG_MATERIAL_IDS } from '../features/customization/materialCatalog.ts';
import {
  CATALOG_PATTERN_ASSETS,
  PATTERN_REPEAT_BOUNDS,
  PATTERN_ROTATION_BOUNDS,
  PATTERN_SCALE_BOUNDS,
} from '../features/customization/patternCustomization.ts';
import { PBR_PROPERTY_SPECS } from '../features/customization/pbrCustomization.ts';
import {
  PRINT_OFFSET_BOUNDS,
  PRINT_ROTATION_BOUNDS,
  PRINT_SCALE_BOUNDS,
  STARTER_PRINT_ASSETS,
} from '../features/customization/printCustomization.ts';
import {
  DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS,
  TEXTURE_NORMAL_SCALE_BOUNDS,
  TEXTURE_REPEAT_BOUNDS,
  TEXTURE_SCALE_BOUNDS,
} from '../features/customization/textureCustomization.ts';
import {
  ERROR_CODES,
  PRINT_POSITIONS,
  RESETTABLE_PROPERTIES,
  TEXTURE_TYPES,
  type ApiErrorEnvelope,
  type ErrorCode,
  type GarmentRegionId,
  type PrintPosition,
} from '../types/api.ts';
import { validateActionAgainstRegistry } from './designActionRegistry.ts';

export interface DesignActionValidationContext {
  readonly source?: 'manual' | 'ai';
  readonly expectedRevision?: number;
  readonly currentRevision?: number;
  readonly supportedRegions?: readonly GarmentRegionId[];
  readonly availableTextureAssetIds?: readonly string[];
  readonly availablePrintAssetIds?: readonly string[];
  readonly availablePatternAssetIds?: readonly string[];
  readonly supportedPrintPositions?: readonly PrintPosition[];
  readonly requestId?: string;
}

export type DesignActionValidationResult =
  { readonly ok: true } | { readonly ok: false; readonly envelope: ApiErrorEnvelope };

const VALID_ERROR_CODE_SET = new Set<string>(ERROR_CODES);

/**
 * Normalizes any internal customization error code into a canonical contract `ErrorCode`
 * and wraps it in the OpenAPI `ApiErrorEnvelope` (`{ error: { code, message, details?, requestId? } }`).
 */
export function buildApiErrorEnvelope(
  rawCode: string,
  message: string,
  details?: Record<string, unknown>,
  requestId?: string,
): ApiErrorEnvelope {
  let code: ErrorCode;
  if (rawCode === 'INVALID_COLOR') {
    code = 'VALIDATION_ERROR';
  } else if (VALID_ERROR_CODE_SET.has(rawCode)) {
    code = rawCode as ErrorCode;
  } else {
    code = 'VALIDATION_ERROR';
  }

  return {
    error: {
      code,
      message,
      ...(details && Object.keys(details).length > 0 ? { details } : {}),
      ...(requestId ? { requestId } : {}),
    },
  };
}

/** Maps a canonical API `ErrorCode` to its localized key in the `errors` i18n namespace. */
export function getErrorTranslationKey(code: ErrorCode): string {
  return `codes.${code}`;
}

function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

/**
 * Standalone, side-effect-free validation pipeline for all 25 discriminated `DesignAction`
 * variants (`P07-T011`, `FR-AI-001`). Validates action shape, registry eligibility, required
 * parameters, garment regions, material catalog IDs, asset IDs, numeric ranges, and revision
 * concurrency, returning canonical `{ error: { code, message, details?, requestId? } }` envelopes.
 */
export function validateDesignActionInput(
  action: unknown,
  context: DesignActionValidationContext = {},
): DesignActionValidationResult {
  const source = context.source ?? 'manual';
  const reqId = context.requestId;

  if (
    context.expectedRevision !== undefined &&
    context.currentRevision !== undefined &&
    context.expectedRevision !== context.currentRevision
  ) {
    return {
      ok: false,
      envelope: buildApiErrorEnvelope(
        'REVISION_CONFLICT',
        `Stale design revision: expected ${context.expectedRevision}, current is ${context.currentRevision}.`,
        {
          expectedRevision: context.expectedRevision,
          currentRevision: context.currentRevision,
        },
        reqId,
      ),
    };
  }

  if (!action || typeof action !== 'object' || Array.isArray(action)) {
    return {
      ok: false,
      envelope: buildApiErrorEnvelope(
        'VALIDATION_ERROR',
        'Design action must be a valid JSON object.',
        undefined,
        reqId,
      ),
    };
  }

  const record = action as Record<string, unknown>;
  if (typeof record.type !== 'string' || record.type.trim().length === 0) {
    return {
      ok: false,
      envelope: buildApiErrorEnvelope(
        'INVALID_ACTION_TYPE',
        'Design action requires a non-empty string "type" discriminator.',
        undefined,
        reqId,
      ),
    };
  }

  const registryCheck = validateActionAgainstRegistry(record.type, source);
  if (!registryCheck.ok) {
    return {
      ok: false,
      envelope: buildApiErrorEnvelope(
        registryCheck.code,
        registryCheck.message,
        { actionType: record.type, source },
        reqId,
      ),
    };
  }

  const supportedRegions = context.supportedRegions ?? COLOR_CUSTOMIZATION_REGIONS;
  const textureAssets = context.availableTextureAssetIds ?? DEFAULT_PHYSICAL_TEXTURE_ASSET_IDS;
  const printAssets =
    context.availablePrintAssetIds ?? STARTER_PRINT_ASSETS.map((asset) => asset.id);
  const patternAssets =
    context.availablePatternAssetIds ?? CATALOG_PATTERN_ASSETS.map((asset) => asset.id);
  const printPositions = context.supportedPrintPositions ?? PRINT_POSITIONS;

  const checkRegion = (allowAll = false): DesignActionValidationResult | null => {
    const region = record.region;
    const valid =
      typeof region === 'string' &&
      ((supportedRegions as readonly string[]).includes(region) || (allowAll && region === 'all'));
    if (!valid) {
      return {
        ok: false,
        envelope: buildApiErrorEnvelope(
          'UNSUPPORTED_REGION',
          `Region "${String(region)}" is not supported on the active garment.`,
          { actionType: record.type, region },
          reqId,
        ),
      };
    }
    return null;
  };

  switch (record.type) {
    case 'set_color': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      if (typeof record.color !== 'string' || !STRICT_HEX_COLOR_PATTERN.test(record.color.trim())) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALIDATION_ERROR',
            `Color "${String(record.color)}" must be a 6-digit HEX string (#RRGGBB).`,
            { actionType: record.type, color: record.color },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'reset_color':
    case 'reset_material':
      return checkRegion(true) ?? { ok: true };

    case 'set_material': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      if (
        typeof record.materialId !== 'string' ||
        !(CATALOG_MATERIAL_IDS as readonly string[]).includes(record.materialId)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'INVALID_MATERIAL_ID',
            `Material "${String(record.materialId)}" is not in the supported fabric catalog.`,
            { actionType: record.type, materialId: record.materialId },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'set_material_properties': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      const props = record.properties as Record<string, unknown> | undefined;
      if (!props || typeof props !== 'object' || Object.keys(props).length === 0) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALIDATION_ERROR',
            'At least one PBR property must be provided.',
            { actionType: record.type },
            reqId,
          ),
        };
      }
      if (props.transmission !== undefined) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'UNSUPPORTED_OPERATION',
            'Transmission is disabled on opaque T-shirt fabric materials.',
            { actionType: record.type, property: 'transmission' },
            reqId,
          ),
        };
      }
      for (const key of ['roughness', 'metalness', 'normalScale', 'opacity'] as const) {
        if (props[key] !== undefined) {
          const spec = PBR_PROPERTY_SPECS[key];
          if (!isFiniteInRange(props[key], spec.min, spec.max)) {
            return {
              ok: false,
              envelope: buildApiErrorEnvelope(
                'VALUE_OUT_OF_RANGE',
                `Property "${key}" must be between ${spec.min} and ${spec.max}.`,
                { actionType: record.type, property: key, value: props[key] },
                reqId,
              ),
            };
          }
        }
      }
      return { ok: true };
    }

    case 'set_texture':
    case 'set_texture_scale':
    case 'set_texture_repeat':
    case 'remove_texture': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      if (
        typeof record.textureType !== 'string' ||
        !(TEXTURE_TYPES as readonly string[]).includes(record.textureType)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALIDATION_ERROR',
            `Texture channel "${String(record.textureType)}" is not supported.`,
            { actionType: record.type, textureType: record.textureType },
            reqId,
          ),
        };
      }
      if (record.type === 'set_texture') {
        if (typeof record.assetId !== 'string' || !textureAssets.includes(record.assetId)) {
          return {
            ok: false,
            envelope: buildApiErrorEnvelope(
              'INVALID_ASSET_ID',
              `Texture asset "${String(record.assetId)}" is not available.`,
              { actionType: record.type, assetId: record.assetId },
              reqId,
            ),
          };
        }
      } else if (record.type === 'set_texture_scale') {
        if (!isFiniteInRange(record.scale, TEXTURE_SCALE_BOUNDS.min, TEXTURE_SCALE_BOUNDS.max)) {
          return {
            ok: false,
            envelope: buildApiErrorEnvelope(
              'VALUE_OUT_OF_RANGE',
              `Texture scale must be between ${TEXTURE_SCALE_BOUNDS.min} and ${TEXTURE_SCALE_BOUNDS.max}.`,
              { actionType: record.type, scale: record.scale },
              reqId,
            ),
          };
        }
      } else if (record.type === 'set_texture_repeat') {
        const rep = record.repeat as Record<string, unknown> | undefined;
        if (
          !rep ||
          !isFiniteInRange(rep.u, TEXTURE_REPEAT_BOUNDS.min, TEXTURE_REPEAT_BOUNDS.max) ||
          !isFiniteInRange(rep.v, TEXTURE_REPEAT_BOUNDS.min, TEXTURE_REPEAT_BOUNDS.max)
        ) {
          return {
            ok: false,
            envelope: buildApiErrorEnvelope(
              'VALUE_OUT_OF_RANGE',
              `Texture repeat U/V must be between ${TEXTURE_REPEAT_BOUNDS.min} and ${TEXTURE_REPEAT_BOUNDS.max}.`,
              { actionType: record.type, repeat: record.repeat },
              reqId,
            ),
          };
        }
      }
      return { ok: true };
    }

    case 'set_normal_scale': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      if (
        !isFiniteInRange(
          record.scale,
          TEXTURE_NORMAL_SCALE_BOUNDS.min,
          TEXTURE_NORMAL_SCALE_BOUNDS.max,
        )
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Normal scale must be between ${TEXTURE_NORMAL_SCALE_BOUNDS.min} and ${TEXTURE_NORMAL_SCALE_BOUNDS.max}.`,
            { actionType: record.type, scale: record.scale },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'add_print': {
      if (typeof record.assetId !== 'string' || !printAssets.includes(record.assetId)) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'INVALID_ASSET_ID',
            `Print asset "${String(record.assetId)}" is not available.`,
            { actionType: record.type, assetId: record.assetId },
            reqId,
          ),
        };
      }
      if (
        typeof record.position !== 'string' ||
        !(printPositions as readonly string[]).includes(record.position)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'UNSUPPORTED_REGION',
            `Print position "${String(record.position)}" is not supported.`,
            { actionType: record.type, position: record.position },
            reqId,
          ),
        };
      }
      if (
        record.scale !== undefined &&
        !isFiniteInRange(record.scale, PRINT_SCALE_BOUNDS.min, PRINT_SCALE_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Print scale must be between ${PRINT_SCALE_BOUNDS.min} and ${PRINT_SCALE_BOUNDS.max}.`,
            { actionType: record.type, scale: record.scale },
            reqId,
          ),
        };
      }
      if (
        record.rotation !== undefined &&
        !isFiniteInRange(record.rotation, PRINT_ROTATION_BOUNDS.min, PRINT_ROTATION_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Print rotation must be between ${PRINT_ROTATION_BOUNDS.min} and ${PRINT_ROTATION_BOUNDS.max}.`,
            { actionType: record.type, rotation: record.rotation },
            reqId,
          ),
        };
      }
      if (
        (record.offsetX !== undefined &&
          !isFiniteInRange(record.offsetX, PRINT_OFFSET_BOUNDS.min, PRINT_OFFSET_BOUNDS.max)) ||
        (record.offsetY !== undefined &&
          !isFiniteInRange(record.offsetY, PRINT_OFFSET_BOUNDS.min, PRINT_OFFSET_BOUNDS.max))
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Print offset must be between ${PRINT_OFFSET_BOUNDS.min} and ${PRINT_OFFSET_BOUNDS.max}.`,
            { actionType: record.type, offsetX: record.offsetX, offsetY: record.offsetY },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'replace_print':
    case 'set_print_position':
    case 'set_print_scale':
    case 'set_print_rotation':
    case 'set_print_visibility':
    case 'remove_print': {
      if (typeof record.printId !== 'string' || record.printId.trim().length === 0) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALIDATION_ERROR',
            'Print action requires a non-empty "printId".',
            { actionType: record.type },
            reqId,
          ),
        };
      }
      if (
        record.type === 'replace_print' &&
        (typeof record.assetId !== 'string' || !printAssets.includes(record.assetId))
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'INVALID_ASSET_ID',
            `Print asset "${String(record.assetId)}" is not available.`,
            { actionType: record.type, assetId: record.assetId },
            reqId,
          ),
        };
      }
      if (
        record.type === 'set_print_position' &&
        (typeof record.position !== 'string' ||
          !(printPositions as readonly string[]).includes(record.position))
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'UNSUPPORTED_REGION',
            `Print position "${String(record.position)}" is not supported.`,
            { actionType: record.type, position: record.position },
            reqId,
          ),
        };
      }
      if (
        record.type === 'set_print_scale' &&
        !isFiniteInRange(record.scale, PRINT_SCALE_BOUNDS.min, PRINT_SCALE_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Print scale must be between ${PRINT_SCALE_BOUNDS.min} and ${PRINT_SCALE_BOUNDS.max}.`,
            { actionType: record.type, scale: record.scale },
            reqId,
          ),
        };
      }
      if (
        record.type === 'set_print_rotation' &&
        !isFiniteInRange(record.rotation, PRINT_ROTATION_BOUNDS.min, PRINT_ROTATION_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Print rotation must be between ${PRINT_ROTATION_BOUNDS.min} and ${PRINT_ROTATION_BOUNDS.max}.`,
            { actionType: record.type, rotation: record.rotation },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'set_pattern': {
      if (typeof record.assetId !== 'string' || !patternAssets.includes(record.assetId)) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'INVALID_ASSET_ID',
            `Pattern asset "${String(record.assetId)}" is not available.`,
            { actionType: record.type, assetId: record.assetId },
            reqId,
          ),
        };
      }
      if (record.repeat !== undefined) {
        const rep = record.repeat as Record<string, unknown>;
        if (
          !rep ||
          !isFiniteInRange(rep.u, PATTERN_REPEAT_BOUNDS.min, PATTERN_REPEAT_BOUNDS.max) ||
          !isFiniteInRange(rep.v, PATTERN_REPEAT_BOUNDS.min, PATTERN_REPEAT_BOUNDS.max)
        ) {
          return {
            ok: false,
            envelope: buildApiErrorEnvelope(
              'VALUE_OUT_OF_RANGE',
              `Pattern repeat must be between ${PATTERN_REPEAT_BOUNDS.min} and ${PATTERN_REPEAT_BOUNDS.max}.`,
              { actionType: record.type, repeat: record.repeat },
              reqId,
            ),
          };
        }
      }
      if (
        record.scale !== undefined &&
        !isFiniteInRange(record.scale, PATTERN_SCALE_BOUNDS.min, PATTERN_SCALE_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Pattern scale must be between ${PATTERN_SCALE_BOUNDS.min} and ${PATTERN_SCALE_BOUNDS.max}.`,
            { actionType: record.type, scale: record.scale },
            reqId,
          ),
        };
      }
      if (
        record.rotation !== undefined &&
        !isFiniteInRange(record.rotation, PATTERN_ROTATION_BOUNDS.min, PATTERN_ROTATION_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Pattern rotation must be between ${PATTERN_ROTATION_BOUNDS.min} and ${PATTERN_ROTATION_BOUNDS.max}.`,
            { actionType: record.type, rotation: record.rotation },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'set_pattern_repeat': {
      const rep = record.repeat as Record<string, unknown> | undefined;
      if (
        !rep ||
        !isFiniteInRange(rep.u, PATTERN_REPEAT_BOUNDS.min, PATTERN_REPEAT_BOUNDS.max) ||
        !isFiniteInRange(rep.v, PATTERN_REPEAT_BOUNDS.min, PATTERN_REPEAT_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Pattern repeat must be between ${PATTERN_REPEAT_BOUNDS.min} and ${PATTERN_REPEAT_BOUNDS.max}.`,
            { actionType: record.type, repeat: record.repeat },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'set_pattern_scale': {
      if (!isFiniteInRange(record.scale, PATTERN_SCALE_BOUNDS.min, PATTERN_SCALE_BOUNDS.max)) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Pattern scale must be between ${PATTERN_SCALE_BOUNDS.min} and ${PATTERN_SCALE_BOUNDS.max}.`,
            { actionType: record.type, scale: record.scale },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'set_pattern_rotation': {
      if (
        !isFiniteInRange(record.rotation, PATTERN_ROTATION_BOUNDS.min, PATTERN_ROTATION_BOUNDS.max)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALUE_OUT_OF_RANGE',
            `Pattern rotation must be between ${PATTERN_ROTATION_BOUNDS.min} and ${PATTERN_ROTATION_BOUNDS.max}.`,
            { actionType: record.type, rotation: record.rotation },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    case 'remove_pattern':
    case 'reset_design':
      return { ok: true };

    case 'reset_region':
      return checkRegion(false) ?? { ok: true };

    case 'reset_property': {
      const regErr = checkRegion(false);
      if (regErr) return regErr;
      if (
        typeof record.property !== 'string' ||
        !(RESETTABLE_PROPERTIES as readonly string[]).includes(record.property)
      ) {
        return {
          ok: false,
          envelope: buildApiErrorEnvelope(
            'VALIDATION_ERROR',
            `Property "${String(record.property)}" is not a supported resettable property.`,
            { actionType: record.type, property: record.property },
            reqId,
          ),
        };
      }
      return { ok: true };
    }

    default:
      return {
        ok: false,
        envelope: buildApiErrorEnvelope(
          'UNSUPPORTED_OPERATION',
          `Action type "${record.type}" is not supported.`,
          { actionType: record.type },
          reqId,
        ),
      };
  }
}
