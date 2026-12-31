import {
  ALLOWED_IMAGE_MIMES,
  DESIGN_ACTION_TYPES,
  DESIGN_SCHEMA_VERSION,
  ERROR_CODES,
  GARMENT_REGIONS,
  GARMENT_TYPES,
  PRINT_POSITIONS,
  PROPOSAL_STATUSES,
  RESETTABLE_PROPERTIES,
  TEXTURE_TYPES,
  UI_ONLY_ACTION_TYPES,
} from '../../types/api.ts';
import type {
  AiMessageInput,
  AiSessionInput,
  AiSessionResponse,
  AllowedImageMime,
  ApiErrorEnvelope,
  ApiErrorPayload,
  Asset,
  Credentials,
  Design,
  DesignAction,
  DesignActionType,
  DesignConfiguration,
  DesignInput,
  ErrorCode,
  Garment,
  GarmentRegionId,
  GeneratePatternInput,
  GeneratePrintInput,
  HealthResponse,
  Material,
  MaterialPropertiesInput,
  PrintPosition,
  Proposal,
  ProposalStatus,
  RepeatUV,
  ResettableProperty,
  ResettableRegionId,
  TextureType,
  User,
} from '../../types/api.ts';

export const MAX_ASSET_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MiB

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ValidationSuccess<T> {
  ok: true;
  value: T;
}

export interface ValidationFailure {
  ok: false;
  status: number;
  error: ApiErrorPayload;
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

export interface ActionValidationContext {
  supportedRegions?: readonly GarmentRegionId[];
  supportedMaterialIds?: readonly string[];
  existingAssetIds?: ReadonlySet<string> | readonly string[];
  existingPrintIds?: ReadonlySet<string> | readonly string[];
  forbidUiOnlyActions?: boolean;
}

export interface DesignValidationContext {
  supportedRegions?: readonly GarmentRegionId[];
  supportedMaterialIds?: readonly string[];
}

function ok<T>(value: T): ValidationSuccess<T> {
  return { ok: true, value };
}

function fail(
  status: number,
  code: ErrorCode,
  message: string,
  details?: Record<string, unknown>,
): ValidationFailure {
  return {
    ok: false,
    status,
    error: details ? { code, message, details } : { code, message },
  };
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPositiveNumber(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0;
}

function isUnitInterval(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0 && value <= 1;
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value);
}

export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && EMAIL_RE.test(value);
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function checkAllowedKeys(
  obj: Record<string, unknown>,
  allowedKeys: readonly string[],
  label: string,
): ValidationFailure | null {
  const unexpected = Object.keys(obj).filter((k) => !allowedKeys.includes(k));
  if (unexpected.length > 0) {
    return fail(422, 'VALIDATION_ERROR', `${label} contains unexpected properties.`, {
      unexpectedProperties: unexpected,
    });
  }
  return null;
}

function checkOptionalRequiresConfirmation(obj: Record<string, unknown>): ValidationFailure | null {
  if (obj.requiresConfirmation !== undefined && typeof obj.requiresConfirmation !== 'boolean') {
    return fail(422, 'VALIDATION_ERROR', 'requiresConfirmation must be a boolean.');
  }
  return null;
}

function hasId(
  collection: ReadonlySet<string> | readonly string[] | undefined,
  id: string,
): boolean {
  if (!collection) return true;
  return 'has' in collection ? collection.has(id) : collection.includes(id);
}

function validateRegionField(
  region: unknown,
  supportedRegions: readonly GarmentRegionId[],
): ValidationResult<GarmentRegionId> {
  if (!isOneOf(region, supportedRegions)) {
    return fail(
      422,
      'UNSUPPORTED_REGION',
      `Region ${String(region)} not supported for this garment`,
      {
        region,
        supportedRegions: [...supportedRegions],
      },
    );
  }
  return ok(region);
}

function validateResettableRegionField(
  region: unknown,
  supportedRegions: readonly GarmentRegionId[],
): ValidationResult<ResettableRegionId> {
  if (region === 'all') return ok('all');
  if (!isOneOf(region, supportedRegions)) {
    return fail(
      422,
      'UNSUPPORTED_REGION',
      `Region ${String(region)} not supported for this garment`,
      {
        region,
        supportedRegions: [...supportedRegions, 'all'],
      },
    );
  }
  return ok(region);
}

function validateRepeatUV(value: unknown, fieldName: string): ValidationResult<RepeatUV> {
  if (!isPlainObject(value)) {
    return fail(422, 'VALIDATION_ERROR', `${fieldName} must be an object with u and v.`);
  }
  const keyErr = checkAllowedKeys(value, ['u', 'v'], fieldName);
  if (keyErr) return keyErr;
  if (!isPositiveNumber(value.u) || !isPositiveNumber(value.v)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', `${fieldName}.u and ${fieldName}.v must be > 0.`, {
      repeat: value,
    });
  }
  return ok({ u: value.u, v: value.v });
}

export function validateHealthResponse(input: unknown): ValidationResult<HealthResponse> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Health response must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['status'], 'HealthResponse');
  if (keyErr) return keyErr;
  if (input.status !== 'ok') {
    return fail(422, 'VALIDATION_ERROR', 'Health status must be "ok".');
  }
  return ok({ status: 'ok' });
}

export function validateCredentials(input: unknown): ValidationResult<Credentials> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'Credentials payload must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(input, ['email', 'password'], 'Credentials');
  if (keyErr) return keyErr;
  if (!isValidEmail(input.email)) {
    return fail(422, 'VALIDATION_ERROR', 'A valid email address is required.', {
      field: 'email',
    });
  }
  if (typeof input.password !== 'string' || input.password.length < 8) {
    return fail(422, 'VALIDATION_ERROR', 'Password must be at least 8 characters long.', {
      field: 'password',
      minLength: 8,
    });
  }
  return ok({ email: input.email, password: input.password });
}

export function validateUser(input: unknown): ValidationResult<User> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'User payload must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id', 'email'], 'User');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.id)) {
    return fail(422, 'VALIDATION_ERROR', 'User id must be a non-empty string.');
  }
  if (!isValidEmail(input.email)) {
    return fail(422, 'VALIDATION_ERROR', 'User email must be valid.');
  }
  return ok({ id: input.id, email: input.email });
}

export function validateGarment(input: unknown): ValidationResult<Garment> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Garment must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id', 'type', 'availableRegions'], 'Garment');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.id)) {
    return fail(422, 'VALIDATION_ERROR', 'Garment id must be a non-empty string.');
  }
  if (!isOneOf(input.type, GARMENT_TYPES)) {
    return fail(422, 'VALIDATION_ERROR', `Unsupported garment type: ${String(input.type)}.`);
  }
  if (!Array.isArray(input.availableRegions) || input.availableRegions.length === 0) {
    return fail(422, 'VALIDATION_ERROR', 'Garment must declare at least one available region.');
  }
  const regions: GarmentRegionId[] = [];
  for (const r of input.availableRegions) {
    if (!isOneOf(r, GARMENT_REGIONS)) {
      return fail(422, 'UNSUPPORTED_REGION', `Unsupported garment region: ${String(r)}.`, {
        region: r,
        supportedRegions: [...GARMENT_REGIONS],
      });
    }
    regions.push(r);
  }
  return ok({ id: input.id, type: input.type, availableRegions: regions });
}

export function validateMaterial(input: unknown): ValidationResult<Material> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Material must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id', 'name'], 'Material');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.id) || !isNonEmptyString(input.name)) {
    return fail(422, 'VALIDATION_ERROR', 'Material id and name must be non-empty strings.');
  }
  return ok({ id: input.id, name: input.name });
}

export function validateDesignConfiguration(
  input: unknown,
  context: DesignValidationContext = {},
): ValidationResult<DesignConfiguration> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'Design configuration must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(
    input,
    ['schemaVersion', 'garmentId', 'regions', 'pattern', 'prints'],
    'DesignConfiguration',
  );
  if (keyErr) return keyErr;

  if (input.schemaVersion !== DESIGN_SCHEMA_VERSION) {
    return fail(
      422,
      'VALIDATION_ERROR',
      `Unsupported design schemaVersion: ${String(input.schemaVersion)}.`,
      { expected: DESIGN_SCHEMA_VERSION, received: input.schemaVersion },
    );
  }
  if (!isNonEmptyString(input.garmentId)) {
    return fail(422, 'VALIDATION_ERROR', 'garmentId must be a non-empty string.');
  }
  if (!isPlainObject(input.regions)) {
    return fail(422, 'VALIDATION_ERROR', 'regions must be an object.');
  }

  const supportedRegions = context.supportedRegions ?? GARMENT_REGIONS;
  const validatedRegions: DesignConfiguration['regions'] = {};
  for (const [regionKey, regionVal] of Object.entries(input.regions)) {
    const regionCheck = validateRegionField(regionKey, supportedRegions);
    if (!regionCheck.ok) return regionCheck;

    if (!isPlainObject(regionVal)) {
      return fail(422, 'VALIDATION_ERROR', `Region ${regionKey} configuration must be an object.`);
    }
    const regionKeyErr = checkAllowedKeys(
      regionVal,
      ['color', 'materialId'],
      `regions.${regionKey}`,
    );
    if (regionKeyErr) return regionKeyErr;

    if (regionVal.color !== undefined && !isValidHexColor(regionVal.color)) {
      return fail(422, 'VALUE_OUT_OF_RANGE', `Invalid HEX color for region ${regionKey}.`, {
        region: regionKey,
        color: regionVal.color,
      });
    }
    if (regionVal.materialId !== undefined) {
      if (!isNonEmptyString(regionVal.materialId)) {
        return fail(422, 'INVALID_MATERIAL_ID', `Invalid materialId for region ${regionKey}.`);
      }
      if (
        context.supportedMaterialIds &&
        !context.supportedMaterialIds.includes(regionVal.materialId)
      ) {
        return fail(
          422,
          'INVALID_MATERIAL_ID',
          `Material ${regionVal.materialId} is not in the supported catalog.`,
          {
            materialId: regionVal.materialId,
            supportedMaterials: [...context.supportedMaterialIds],
          },
        );
      }
    }

    validatedRegions[regionCheck.value] = {
      ...(regionVal.color !== undefined ? { color: regionVal.color } : {}),
      ...(regionVal.materialId !== undefined ? { materialId: regionVal.materialId } : {}),
    };
  }

  if (input.pattern !== undefined && input.pattern !== null && !isPlainObject(input.pattern)) {
    return fail(422, 'VALIDATION_ERROR', 'pattern must be an object or null.');
  }
  if (!Array.isArray(input.prints) || !input.prints.every((p) => isPlainObject(p))) {
    return fail(422, 'VALIDATION_ERROR', 'prints must be an array of objects.');
  }

  return ok({
    schemaVersion: DESIGN_SCHEMA_VERSION,
    garmentId: input.garmentId,
    regions: validatedRegions,
    pattern: (input.pattern ?? null) as DesignConfiguration['pattern'],
    prints: input.prints as DesignConfiguration['prints'],
  });
}

export function validateDesignInput(
  input: unknown,
  context: DesignValidationContext = {},
): ValidationResult<DesignInput> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'Design input must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(
    input,
    ['name', 'expectedRevision', 'configuration'],
    'DesignInput',
  );
  if (keyErr) return keyErr;

  if (typeof input.name !== 'string' || input.name.trim().length < 1 || input.name.length > 120) {
    return fail(422, 'VALIDATION_ERROR', 'Design name must be between 1 and 120 characters.', {
      field: 'name',
    });
  }
  if (input.expectedRevision !== undefined && !isPositiveInteger(input.expectedRevision)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', 'expectedRevision must be an integer >= 1.', {
      field: 'expectedRevision',
      value: input.expectedRevision,
    });
  }

  const configResult = validateDesignConfiguration(input.configuration, context);
  if (!configResult.ok) return configResult;

  return ok({
    name: input.name,
    ...(input.expectedRevision !== undefined ? { expectedRevision: input.expectedRevision } : {}),
    configuration: configResult.value,
  });
}

export function validateDesign(
  input: unknown,
  context: DesignValidationContext = {},
): ValidationResult<Design> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Design must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id', 'name', 'revision', 'configuration'], 'Design');
  if (keyErr) return keyErr;

  if (!isNonEmptyString(input.id)) {
    return fail(422, 'VALIDATION_ERROR', 'Design id must be a non-empty string.');
  }
  if (typeof input.name !== 'string' || input.name.trim().length < 1 || input.name.length > 120) {
    return fail(422, 'VALIDATION_ERROR', 'Design name must be between 1 and 120 characters.');
  }
  if (!isPositiveInteger(input.revision)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', 'Design revision must be an integer >= 1.');
  }
  const configResult = validateDesignConfiguration(input.configuration, context);
  if (!configResult.ok) return configResult;

  return ok({
    id: input.id,
    name: input.name,
    revision: input.revision,
    configuration: configResult.value,
  });
}

export function validateAsset(input: unknown): ValidationResult<Asset> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Asset must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id', 'mime', 'sizeBytes'], 'Asset');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.id)) {
    return fail(422, 'VALIDATION_ERROR', 'Asset id must be a non-empty string.');
  }
  if (!isOneOf(input.mime, ALLOWED_IMAGE_MIMES)) {
    return fail(422, 'VALIDATION_ERROR', `Unsupported asset MIME type: ${String(input.mime)}.`, {
      mime: input.mime,
      allowedMimes: [...ALLOWED_IMAGE_MIMES],
    });
  }
  if (!isPositiveInteger(input.sizeBytes)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', 'Asset sizeBytes must be a positive integer.');
  }
  return ok({ id: input.id, mime: input.mime, sizeBytes: input.sizeBytes });
}

export function validateAssetUpload(
  input: { mime: unknown; sizeBytes: unknown },
  maxBytes: number = MAX_ASSET_UPLOAD_BYTES,
): ValidationResult<{ mime: AllowedImageMime; sizeBytes: number }> {
  if (!isOneOf(input.mime, ALLOWED_IMAGE_MIMES)) {
    return fail(422, 'VALIDATION_ERROR', `Unsupported image MIME type: ${String(input.mime)}.`, {
      mime: input.mime,
      allowedMimes: [...ALLOWED_IMAGE_MIMES],
    });
  }
  if (!isPositiveInteger(input.sizeBytes)) {
    return fail(422, 'VALIDATION_ERROR', 'Uploaded file must be non-empty.');
  }
  if (input.sizeBytes > maxBytes) {
    return fail(
      413,
      'PAYLOAD_TOO_LARGE',
      `Uploaded file exceeds the maximum permitted size of ${maxBytes} bytes.`,
      { sizeBytes: input.sizeBytes, maxBytes },
    );
  }
  return ok({ mime: input.mime, sizeBytes: input.sizeBytes });
}

export function validateDesignAction(
  input: unknown,
  context: ActionValidationContext = {},
): ValidationResult<DesignAction> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Design action must be an object.');
  }
  if (!isOneOf(input.type, DESIGN_ACTION_TYPES)) {
    return fail(
      422,
      'INVALID_ACTION_TYPE',
      `Unsupported design action type: ${String(input.type)}.`,
      { type: input.type },
    );
  }
  const type: DesignActionType = input.type;

  if (context.forbidUiOnlyActions && (UI_ONLY_ACTION_TYPES as readonly string[]).includes(type)) {
    return fail(
      422,
      'UNSUPPORTED_OPERATION',
      `Action ${type} is UI-only and cannot be proposed by AI.`,
      { type },
    );
  }

  const reqConfErr = checkOptionalRequiresConfirmation(input);
  if (reqConfErr) return reqConfErr;

  const supportedRegions = context.supportedRegions ?? GARMENT_REGIONS;

  switch (type) {
    case 'set_color': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'color', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isValidHexColor(input.color)) {
        return fail(
          422,
          'VALUE_OUT_OF_RANGE',
          'color must be a valid 6-digit HEX string (#RRGGBB).',
          {
            color: input.color,
          },
        );
      }
      return ok(input as unknown as DesignAction);
    }

    case 'reset_color': {
      const keyErr = checkAllowedKeys(input, ['type', 'region', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      const region = validateResettableRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      return ok(input as unknown as DesignAction);
    }

    case 'set_material': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'materialId', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isNonEmptyString(input.materialId)) {
        return fail(422, 'INVALID_MATERIAL_ID', 'materialId must be a non-empty string.');
      }
      if (
        context.supportedMaterialIds &&
        !context.supportedMaterialIds.includes(input.materialId)
      ) {
        return fail(
          422,
          'INVALID_MATERIAL_ID',
          `Material ${input.materialId} is not available in the catalog.`,
          {
            materialId: input.materialId,
            supportedMaterials: [...context.supportedMaterialIds],
          },
        );
      }
      return ok(input as unknown as DesignAction);
    }

    case 'reset_material': {
      const keyErr = checkAllowedKeys(input, ['type', 'region', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      const region = validateResettableRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      return ok(input as unknown as DesignAction);
    }

    case 'set_material_properties': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'properties', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isPlainObject(input.properties) || Object.keys(input.properties).length === 0) {
        return fail(
          422,
          'VALIDATION_ERROR',
          'properties must be an object with at least one PBR property.',
        );
      }
      const propKeyErr = checkAllowedKeys(
        input.properties,
        ['roughness', 'metalness', 'normalScale', 'opacity', 'transmission'],
        'set_material_properties.properties',
      );
      if (propKeyErr) return propKeyErr;

      const props = input.properties as MaterialPropertiesInput;
      if (props.roughness !== undefined && !isUnitInterval(props.roughness)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'roughness must be between 0 and 1.', {
          field: 'roughness',
          value: props.roughness,
        });
      }
      if (props.metalness !== undefined && !isUnitInterval(props.metalness)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'metalness must be between 0 and 1.', {
          field: 'metalness',
          value: props.metalness,
        });
      }
      if (props.normalScale !== undefined && !isNonNegativeNumber(props.normalScale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'normalScale must be >= 0.', {
          field: 'normalScale',
          value: props.normalScale,
        });
      }
      if (props.opacity !== undefined && !isUnitInterval(props.opacity)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'opacity must be between 0 and 1.', {
          field: 'opacity',
          value: props.opacity,
        });
      }
      if (props.transmission !== undefined && !isUnitInterval(props.transmission)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'transmission must be between 0 and 1.', {
          field: 'transmission',
          value: props.transmission,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_texture': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'textureType', 'assetId', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isOneOf<TextureType>(input.textureType, TEXTURE_TYPES)) {
        return fail(
          422,
          'VALIDATION_ERROR',
          `Unsupported textureType: ${String(input.textureType)}.`,
        );
      }
      if (!isNonEmptyString(input.assetId) || !hasId(context.existingAssetIds, input.assetId)) {
        return fail(422, 'INVALID_ASSET_ID', `Asset ${String(input.assetId)} does not exist.`, {
          assetId: input.assetId,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_texture_scale': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'textureType', 'scale', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isOneOf<TextureType>(input.textureType, TEXTURE_TYPES)) {
        return fail(
          422,
          'VALIDATION_ERROR',
          `Unsupported textureType: ${String(input.textureType)}.`,
        );
      }
      if (!isPositiveNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Texture scale must be > 0.', {
          scale: input.scale,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_texture_repeat': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'textureType', 'repeat', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isOneOf<TextureType>(input.textureType, TEXTURE_TYPES)) {
        return fail(
          422,
          'VALIDATION_ERROR',
          `Unsupported textureType: ${String(input.textureType)}.`,
        );
      }
      const repeat = validateRepeatUV(input.repeat, 'repeat');
      if (!repeat.ok) return repeat;
      return ok(input as unknown as DesignAction);
    }

    case 'set_normal_scale': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'scale', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isNonNegativeNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Normal scale must be >= 0.', {
          scale: input.scale,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'remove_texture': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'textureType', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isOneOf<TextureType>(input.textureType, TEXTURE_TYPES)) {
        return fail(
          422,
          'VALIDATION_ERROR',
          `Unsupported textureType: ${String(input.textureType)}.`,
        );
      }
      return ok(input as unknown as DesignAction);
    }

    case 'add_print': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'assetId', 'position', 'scale', 'rotation', 'visible', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.assetId) || !hasId(context.existingAssetIds, input.assetId)) {
        return fail(422, 'INVALID_ASSET_ID', `Asset ${String(input.assetId)} does not exist.`, {
          assetId: input.assetId,
        });
      }
      if (!isOneOf<PrintPosition>(input.position, PRINT_POSITIONS)) {
        return fail(
          422,
          'VALUE_OUT_OF_RANGE',
          `Unsupported print position: ${String(input.position)}.`,
          {
            position: input.position,
            supportedPositions: [...PRINT_POSITIONS],
          },
        );
      }
      if (input.scale !== undefined && !isPositiveNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Print scale must be > 0.', { scale: input.scale });
      }
      if (input.rotation !== undefined && !isFiniteNumber(input.rotation)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Print rotation must be a finite number.');
      }
      if (input.visible !== undefined && typeof input.visible !== 'boolean') {
        return fail(422, 'VALIDATION_ERROR', 'Print visible must be a boolean.');
      }
      return ok(input as unknown as DesignAction);
    }

    case 'replace_print': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'printId', 'assetId', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`, {
          printId: input.printId,
        });
      }
      if (!isNonEmptyString(input.assetId) || !hasId(context.existingAssetIds, input.assetId)) {
        return fail(422, 'INVALID_ASSET_ID', `Asset ${String(input.assetId)} does not exist.`, {
          assetId: input.assetId,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_print_position': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'printId', 'position', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`);
      }
      if (!isOneOf<PrintPosition>(input.position, PRINT_POSITIONS)) {
        return fail(
          422,
          'VALUE_OUT_OF_RANGE',
          `Unsupported print position: ${String(input.position)}.`,
        );
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_print_scale': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'printId', 'scale', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`);
      }
      if (!isPositiveNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Print scale must be > 0.', { scale: input.scale });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_print_rotation': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'printId', 'rotation', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`);
      }
      if (!isFiniteNumber(input.rotation)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Print rotation must be a finite number.');
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_print_visibility': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'printId', 'visible', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`);
      }
      if (typeof input.visible !== 'boolean') {
        return fail(422, 'VALIDATION_ERROR', 'Print visible must be a boolean.');
      }
      return ok(input as unknown as DesignAction);
    }

    case 'remove_print': {
      const keyErr = checkAllowedKeys(input, ['type', 'printId', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.printId) || !hasId(context.existingPrintIds, input.printId)) {
        return fail(422, 'VALIDATION_ERROR', `Print ${String(input.printId)} does not exist.`);
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_pattern': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'assetId', 'repeat', 'scale', 'rotation', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      if (!isNonEmptyString(input.assetId) || !hasId(context.existingAssetIds, input.assetId)) {
        return fail(422, 'INVALID_ASSET_ID', `Asset ${String(input.assetId)} does not exist.`, {
          assetId: input.assetId,
        });
      }
      if (input.repeat !== undefined) {
        const repeat = validateRepeatUV(input.repeat, 'repeat');
        if (!repeat.ok) return repeat;
      }
      if (input.scale !== undefined && !isPositiveNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Pattern scale must be > 0.', {
          scale: input.scale,
        });
      }
      if (input.rotation !== undefined && !isFiniteNumber(input.rotation)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Pattern rotation must be a finite number.');
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_pattern_repeat': {
      const keyErr = checkAllowedKeys(input, ['type', 'repeat', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      const repeat = validateRepeatUV(input.repeat, 'repeat');
      if (!repeat.ok) return repeat;
      return ok(input as unknown as DesignAction);
    }

    case 'set_pattern_scale': {
      const keyErr = checkAllowedKeys(input, ['type', 'scale', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      if (!isPositiveNumber(input.scale)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Pattern scale must be > 0.', {
          scale: input.scale,
        });
      }
      return ok(input as unknown as DesignAction);
    }

    case 'set_pattern_rotation': {
      const keyErr = checkAllowedKeys(input, ['type', 'rotation', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      if (!isFiniteNumber(input.rotation)) {
        return fail(422, 'VALUE_OUT_OF_RANGE', 'Pattern rotation must be a finite number.');
      }
      return ok(input as unknown as DesignAction);
    }

    case 'remove_pattern':
    case 'reset_design': {
      const keyErr = checkAllowedKeys(input, ['type', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      return ok(input as unknown as DesignAction);
    }

    case 'reset_region': {
      const keyErr = checkAllowedKeys(input, ['type', 'region', 'requiresConfirmation'], type);
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      return ok(input as unknown as DesignAction);
    }

    case 'reset_property': {
      const keyErr = checkAllowedKeys(
        input,
        ['type', 'region', 'property', 'requiresConfirmation'],
        type,
      );
      if (keyErr) return keyErr;
      const region = validateRegionField(input.region, supportedRegions);
      if (!region.ok) return region;
      if (!isOneOf<ResettableProperty>(input.property, RESETTABLE_PROPERTIES)) {
        return fail(
          422,
          'VALIDATION_ERROR',
          `Unsupported reset property: ${String(input.property)}.`,
        );
      }
      return ok(input as unknown as DesignAction);
    }
  }
}

export function validateProposal(
  input: unknown,
  context: ActionValidationContext = {},
): ValidationResult<Proposal> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Proposal must be an object.');
  }
  const keyErr = checkAllowedKeys(
    input,
    ['id', 'designId', 'baseRevision', 'status', 'actions', 'requiresConfirmation'],
    'Proposal',
  );
  if (keyErr) return keyErr;

  if (!isNonEmptyString(input.id) || !isNonEmptyString(input.designId)) {
    return fail(422, 'VALIDATION_ERROR', 'Proposal id and designId must be non-empty strings.');
  }
  if (!isPositiveInteger(input.baseRevision)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', 'Proposal baseRevision must be an integer >= 1.');
  }
  if (!isOneOf<ProposalStatus>(input.status, PROPOSAL_STATUSES)) {
    return fail(422, 'VALIDATION_ERROR', `Invalid proposal status: ${String(input.status)}.`);
  }
  if (typeof input.requiresConfirmation !== 'boolean') {
    return fail(422, 'VALIDATION_ERROR', 'Proposal requiresConfirmation must be a boolean.');
  }
  if (!Array.isArray(input.actions)) {
    return fail(422, 'VALIDATION_ERROR', 'Proposal actions must be an array.');
  }
  const validatedActions: DesignAction[] = [];
  for (const action of input.actions) {
    const res = validateDesignAction(action, context);
    if (!res.ok) return res;
    validatedActions.push(res.value);
  }
  return ok({
    id: input.id,
    designId: input.designId,
    baseRevision: input.baseRevision,
    status: input.status,
    actions: validatedActions,
    requiresConfirmation: input.requiresConfirmation,
  });
}

export function validateAiSessionInput(input: unknown): ValidationResult<AiSessionInput> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'AI session payload must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(input, ['designId'], 'AiSessionInput');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.designId)) {
    return fail(422, 'VALIDATION_ERROR', 'designId must be a non-empty string.');
  }
  return ok({ designId: input.designId });
}

export function validateAiSessionResponse(input: unknown): ValidationResult<AiSessionResponse> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'AI session response must be an object.');
  }
  const keyErr = checkAllowedKeys(input, ['id'], 'AiSessionResponse');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.id)) {
    return fail(422, 'VALIDATION_ERROR', 'Session id must be a non-empty string.');
  }
  return ok({ id: input.id });
}

export function validateAiMessageInput(input: unknown): ValidationResult<AiMessageInput> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'AI message payload must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(input, ['message', 'baseRevision'], 'AiMessageInput');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.message)) {
    return fail(422, 'VALIDATION_ERROR', 'message must be a non-empty string.');
  }
  if (!isPositiveInteger(input.baseRevision)) {
    return fail(422, 'VALUE_OUT_OF_RANGE', 'baseRevision must be an integer >= 1.');
  }
  return ok({ message: input.message, baseRevision: input.baseRevision });
}

export function validateGeneratePrintInput(input: unknown): ValidationResult<GeneratePrintInput> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'Print generation payload must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(input, ['prompt'], 'GeneratePrintInput');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.prompt)) {
    return fail(422, 'VALIDATION_ERROR', 'prompt must be a non-empty string.');
  }
  return ok({ prompt: input.prompt });
}

export function validateGeneratePatternInput(
  input: unknown,
): ValidationResult<GeneratePatternInput> {
  if (!isPlainObject(input)) {
    return fail(400, 'BAD_REQUEST', 'Pattern generation payload must be a JSON object.');
  }
  const keyErr = checkAllowedKeys(input, ['prompt', 'seamless'], 'GeneratePatternInput');
  if (keyErr) return keyErr;
  if (!isNonEmptyString(input.prompt)) {
    return fail(422, 'VALIDATION_ERROR', 'prompt must be a non-empty string.');
  }
  if (input.seamless !== undefined && typeof input.seamless !== 'boolean') {
    return fail(422, 'VALIDATION_ERROR', 'seamless must be a boolean.');
  }
  return ok({
    prompt: input.prompt,
    ...(input.seamless !== undefined ? { seamless: input.seamless } : {}),
  });
}

export function validateErrorEnvelope(input: unknown): ValidationResult<ApiErrorEnvelope> {
  if (!isPlainObject(input)) {
    return fail(422, 'VALIDATION_ERROR', 'Error envelope must be an object.');
  }
  const envKeyErr = checkAllowedKeys(input, ['error'], 'ErrorEnvelope');
  if (envKeyErr) return envKeyErr;

  if (!isPlainObject(input.error)) {
    return fail(422, 'VALIDATION_ERROR', 'Error envelope must contain an error object.');
  }
  const errKeyErr = checkAllowedKeys(
    input.error,
    ['code', 'message', 'requestId', 'details'],
    'ErrorPayload',
  );
  if (errKeyErr) return errKeyErr;

  if (!isOneOf<ErrorCode>(input.error.code, ERROR_CODES)) {
    return fail(422, 'VALIDATION_ERROR', `Unknown error code: ${String(input.error.code)}.`);
  }
  if (!isNonEmptyString(input.error.message)) {
    return fail(422, 'VALIDATION_ERROR', 'Error message must be a non-empty string.');
  }
  if (input.error.requestId !== undefined && !isNonEmptyString(input.error.requestId)) {
    return fail(
      422,
      'VALIDATION_ERROR',
      'Error requestId must be a non-empty string when present.',
    );
  }
  if (input.error.details !== undefined && !isPlainObject(input.error.details)) {
    return fail(422, 'VALIDATION_ERROR', 'Error details must be an object when present.');
  }
  if (
    input.error.details &&
    ('stack' in input.error.details || 'traceback' in input.error.details)
  ) {
    return fail(422, 'VALIDATION_ERROR', 'Error details must never expose stack traces.');
  }

  return ok(input as unknown as ApiErrorEnvelope);
}
