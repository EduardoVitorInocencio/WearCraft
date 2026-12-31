import type {
  AllowedImageMime,
  RemovePatternAction,
  RepeatUV,
  SetPatternAction,
  SetPatternRepeatAction,
  SetPatternRotationAction,
  SetPatternScaleAction,
} from '../../types/api.ts';
import {
  MAX_PRINT_FILE_BYTES,
  validatePrintImageFile,
  type PrintUploadErrorCode,
} from './printCustomization.ts';

export const MAX_PATTERN_FILE_BYTES = MAX_PRINT_FILE_BYTES;

export const PATTERN_REPEAT_BOUNDS = { min: 0.25, max: 12, step: 0.25 } as const;
export const PATTERN_SCALE_BOUNDS = { min: 0.25, max: 4.0, step: 0.05 } as const;
export const PATTERN_ROTATION_BOUNDS = { min: -180, max: 180, step: 5 } as const;

export const DEFAULT_PATTERN_REPEAT: RepeatUV = { u: 2, v: 2 };
export const DEFAULT_PATTERN_SCALE = 1;
export const DEFAULT_PATTERN_ROTATION = 0;

export interface PatternAssetRecord {
  readonly id: string;
  readonly name: string;
  readonly labelKey?: string;
  readonly dataUrl: string;
  readonly mimeType: AllowedImageMime | 'image/svg+xml';
  readonly source: 'catalog' | 'upload';
  readonly sizeBytes?: number;
}

export interface GarmentPatternState {
  readonly assetId: string;
  readonly repeat: RepeatUV;
  readonly scale: number;
  readonly rotation: number;
}

export type PatternAction =
  | SetPatternAction
  | SetPatternRepeatAction
  | SetPatternScaleAction
  | SetPatternRotationAction
  | RemovePatternAction;

export type PatternActionErrorCode =
  'INVALID_ASSET_ID' | 'VALUE_OUT_OF_RANGE' | 'NOT_FOUND' | 'VALIDATION_ERROR';

export type PatternActionExecutionResult =
  | { readonly ok: true; readonly pattern: GarmentPatternState | null }
  | {
      readonly ok: false;
      readonly pattern: GarmentPatternState | null;
      readonly code: PatternActionErrorCode;
      readonly message: string;
    };

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Built-in seamless catalog surface patterns (`512×512` tileable SVGs) ready for immediate
 * full-surface UV mapping without external network fetches.
 */
export const CATALOG_PATTERN_ASSETS: readonly PatternAssetRecord[] = [
  {
    id: 'pattern-stripes',
    name: 'Stripes',
    labelKey: 'shell.patternPanel.catalog.stripes',
    mimeType: 'image/svg+xml',
    source: 'catalog',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#FAF7F2"/>
        <rect y="0" width="256" height="44" fill="#153D32"/>
        <rect y="128" width="256" height="44" fill="#153D32"/>
        <rect y="56" width="256" height="10" fill="#B96C52"/>
        <rect y="184" width="256" height="10" fill="#B96C52"/>
      </svg>
    `),
  },
  {
    id: 'pattern-checker',
    name: 'Checkerboard',
    labelKey: 'shell.patternPanel.catalog.checker',
    mimeType: 'image/svg+xml',
    source: 'catalog',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#F7F3EF"/>
        <rect x="0" y="0" width="128" height="128" fill="#2A2925"/>
        <rect x="128" y="128" width="128" height="128" fill="#2A2925"/>
        <rect x="0" y="128" width="128" height="128" fill="#D9CFC2" fill-opacity="0.45"/>
        <rect x="128" y="0" width="128" height="128" fill="#D9CFC2" fill-opacity="0.45"/>
      </svg>
    `),
  },
  {
    id: 'pattern-polka',
    name: 'Polka dots',
    labelKey: 'shell.patternPanel.catalog.polka',
    mimeType: 'image/svg+xml',
    source: 'catalog',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#FAF7F2"/>
        <circle cx="64" cy="64" r="24" fill="#B96C52"/>
        <circle cx="192" cy="192" r="24" fill="#B96C52"/>
        <circle cx="192" cy="64" r="14" fill="#153D32"/>
        <circle cx="64" cy="192" r="14" fill="#153D32"/>
      </svg>
    `),
  },
  {
    id: 'pattern-chevron',
    name: 'Chevron',
    labelKey: 'shell.patternPanel.catalog.chevron',
    mimeType: 'image/svg+xml',
    source: 'catalog',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#F7F3EF"/>
        <path d="M0 64 L64 0 L128 64 L192 0 L256 64 L256 108 L192 44 L128 108 L64 44 L0 108 Z" fill="#153D32"/>
        <path d="M0 192 L64 128 L128 192 L192 128 L256 192 L256 236 L192 172 L128 236 L64 172 L0 236 Z" fill="#B96C52"/>
      </svg>
    `),
  },
  {
    id: 'pattern-botanical',
    name: 'Botanical',
    labelKey: 'shell.patternPanel.catalog.botanical',
    mimeType: 'image/svg+xml',
    source: 'catalog',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#F4EFE6"/>
        <path d="M64 120 C64 72 104 42 128 32 C122 72 104 106 64 120 Z" fill="#153D32"/>
        <path d="M64 120 C36 96 24 64 26 36 C56 54 70 84 64 120 Z" fill="#3A6B5C"/>
        <path d="M192 244 C192 196 232 166 256 156 C250 196 232 230 192 244 Z" fill="#153D32"/>
        <path d="M192 244 C164 220 152 188 154 160 C184 178 198 208 192 244 Z" fill="#B96C52"/>
        <circle cx="188" cy="76" r="10" fill="#B96C52"/>
        <circle cx="68" cy="204" r="10" fill="#B96C52"/>
      </svg>
    `),
  },
] as const;

export const INITIAL_GARMENT_PATTERN: GarmentPatternState | null = null;

/** Validates and reads a user-uploaded seamless pattern image (`PNG`, `JPEG`, `WebP` <= 10 MB). */
export async function readUploadedPatternFile(
  file: File,
  idGenerator: () => string = () =>
    `pattern-upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
): Promise<
  | { readonly ok: true; readonly asset: PatternAssetRecord }
  | { readonly ok: false; readonly code: PrintUploadErrorCode; readonly message: string }
> {
  const validation = validatePrintImageFile(file);
  if (!validation.ok) {
    return validation;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string' || !reader.result.startsWith('data:image/')) {
        resolve({
          ok: false,
          code: 'READ_FAILED',
          message: 'Could not read the selected pattern image file.',
        });
        return;
      }
      resolve({
        ok: true,
        asset: {
          id: idGenerator(),
          name: file.name || 'Uploaded pattern',
          dataUrl: reader.result,
          mimeType: validation.mimeType,
          source: 'upload',
          sizeBytes: validation.sizeBytes,
        },
      });
    };
    reader.onerror = () => {
      resolve({
        ok: false,
        code: 'READ_FAILED',
        message: 'Failed to read the selected pattern image file.',
      });
    };
    reader.readAsDataURL(file);
  });
}

function isValidRepeat(repeat: RepeatUV | undefined): repeat is RepeatUV {
  if (!repeat) return false;
  return (
    typeof repeat.u === 'number' &&
    Number.isFinite(repeat.u) &&
    repeat.u >= PATTERN_REPEAT_BOUNDS.min &&
    repeat.u <= PATTERN_REPEAT_BOUNDS.max &&
    typeof repeat.v === 'number' &&
    Number.isFinite(repeat.v) &&
    repeat.v >= PATTERN_REPEAT_BOUNDS.min &&
    repeat.v <= PATTERN_REPEAT_BOUNDS.max
  );
}

function isValidScale(scale: number | undefined): scale is number {
  return (
    typeof scale === 'number' &&
    Number.isFinite(scale) &&
    scale >= PATTERN_SCALE_BOUNDS.min &&
    scale <= PATTERN_SCALE_BOUNDS.max
  );
}

function isValidRotation(rotation: number | undefined): rotation is number {
  return (
    typeof rotation === 'number' &&
    Number.isFinite(rotation) &&
    rotation >= PATTERN_ROTATION_BOUNDS.min &&
    rotation <= PATTERN_ROTATION_BOUNDS.max
  );
}

/**
 * Validates and executes all 5 surface pattern actions:
 * `set_pattern`, `set_pattern_repeat`, `set_pattern_scale`, `set_pattern_rotation`, `remove_pattern`.
 */
export function executePatternAction(
  current: GarmentPatternState | null,
  action: PatternAction,
  availableAssetIds: readonly string[],
): PatternActionExecutionResult {
  if (action.type === 'remove_pattern') {
    return { ok: true, pattern: null };
  }

  if (action.type === 'set_pattern') {
    if (!action.assetId || !availableAssetIds.includes(action.assetId)) {
      return {
        ok: false,
        pattern: current,
        code: 'INVALID_ASSET_ID',
        message: `Pattern asset "${action.assetId}" is not available.`,
      };
    }

    const repeat = action.repeat ?? current?.repeat ?? DEFAULT_PATTERN_REPEAT;
    if (!isValidRepeat(repeat)) {
      return {
        ok: false,
        pattern: current,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Pattern repeat must be between ${PATTERN_REPEAT_BOUNDS.min} and ${PATTERN_REPEAT_BOUNDS.max}.`,
      };
    }

    const scale = action.scale ?? current?.scale ?? DEFAULT_PATTERN_SCALE;
    if (!isValidScale(scale)) {
      return {
        ok: false,
        pattern: current,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Pattern scale must be between ${PATTERN_SCALE_BOUNDS.min} and ${PATTERN_SCALE_BOUNDS.max}.`,
      };
    }

    const rotation = action.rotation ?? current?.rotation ?? DEFAULT_PATTERN_ROTATION;
    if (!isValidRotation(rotation)) {
      return {
        ok: false,
        pattern: current,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Pattern rotation must be between ${PATTERN_ROTATION_BOUNDS.min} and ${PATTERN_ROTATION_BOUNDS.max} degrees.`,
      };
    }

    return {
      ok: true,
      pattern: {
        assetId: action.assetId,
        repeat: { u: repeat.u, v: repeat.v },
        scale,
        rotation,
      },
    };
  }

  if (!current) {
    return {
      ok: false,
      pattern: current,
      code: 'NOT_FOUND',
      message: 'No active surface pattern to update.',
    };
  }

  if (action.type === 'set_pattern_repeat') {
    if (!isValidRepeat(action.repeat)) {
      return {
        ok: false,
        pattern: current,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Pattern repeat must be between ${PATTERN_REPEAT_BOUNDS.min} and ${PATTERN_REPEAT_BOUNDS.max}.`,
      };
    }
    return {
      ok: true,
      pattern: {
        ...current,
        repeat: { u: action.repeat.u, v: action.repeat.v },
      },
    };
  }

  if (action.type === 'set_pattern_scale') {
    if (!isValidScale(action.scale)) {
      return {
        ok: false,
        pattern: current,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Pattern scale must be between ${PATTERN_SCALE_BOUNDS.min} and ${PATTERN_SCALE_BOUNDS.max}.`,
      };
    }
    return {
      ok: true,
      pattern: {
        ...current,
        scale: action.scale,
      },
    };
  }

  // set_pattern_rotation
  if (!isValidRotation(action.rotation)) {
    return {
      ok: false,
      pattern: current,
      code: 'VALUE_OUT_OF_RANGE',
      message: `Pattern rotation must be between ${PATTERN_ROTATION_BOUNDS.min} and ${PATTERN_ROTATION_BOUNDS.max} degrees.`,
    };
  }
  return {
    ok: true,
    pattern: {
      ...current,
      rotation: action.rotation,
    },
  };
}

/** Identifies uploaded pattern assets no longer referenced by the active pattern. */
export function findOrphanUploadedPatternAssets(
  uploadedAssets: readonly PatternAssetRecord[],
  activePattern: GarmentPatternState | null,
): readonly string[] {
  return uploadedAssets
    .filter((asset) => asset.source === 'upload' && activePattern?.assetId !== asset.id)
    .map((asset) => asset.id);
}
