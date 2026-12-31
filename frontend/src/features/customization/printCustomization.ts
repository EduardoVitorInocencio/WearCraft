import {
  ALLOWED_IMAGE_MIMES,
  PRINT_POSITIONS,
  type AddPrintAction,
  type AllowedImageMime,
  type PrintPosition,
  type RemovePrintAction,
  type ReplacePrintAction,
  type SetPrintPositionAction,
  type SetPrintRotationAction,
  type SetPrintScaleAction,
  type SetPrintVisibilityAction,
} from '../../types/api.ts';

export const MAX_PRINT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per ASSET_STORAGE_SPEC

export const PRINT_SCALE_BOUNDS = { min: 0.25, max: 2.0, step: 0.05 } as const;
export const PRINT_ROTATION_BOUNDS = { min: -180, max: 180, step: 5 } as const;
export const PRINT_OFFSET_BOUNDS = { min: -1, max: 1, step: 0.05 } as const;

export interface PrintAssetRecord {
  readonly id: string;
  readonly name: string;
  readonly dataUrl: string;
  readonly mimeType: AllowedImageMime | 'image/svg+xml';
  readonly source: 'starter' | 'upload';
  readonly sizeBytes?: number;
}

export interface GarmentPrintLayer {
  readonly id: string;
  readonly assetId: string;
  readonly position: PrintPosition;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly scale: number;
  readonly rotation: number;
  readonly visible: boolean;
}

export type PrintAction =
  | (AddPrintAction & { readonly offsetX?: number; readonly offsetY?: number })
  | ReplacePrintAction
  | (SetPrintPositionAction & { readonly offsetX?: number; readonly offsetY?: number })
  | SetPrintScaleAction
  | SetPrintRotationAction
  | SetPrintVisibilityAction
  | RemovePrintAction;

export type PrintActionErrorCode =
  | 'INVALID_ASSET_ID'
  | 'UNSUPPORTED_REGION'
  | 'VALUE_OUT_OF_RANGE'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR';

export type PrintActionExecutionResult =
  | { readonly ok: true; readonly prints: readonly GarmentPrintLayer[]; readonly printId?: string }
  | {
      readonly ok: false;
      readonly prints: readonly GarmentPrintLayer[];
      readonly code: PrintActionErrorCode;
      readonly message: string;
    };

export type PrintUploadErrorCode =
  'INVALID_MIME_TYPE' | 'PAYLOAD_TOO_LARGE' | 'EMPTY_FILE' | 'READ_FAILED';

export type PrintFileValidationResult =
  | { readonly ok: true; readonly mimeType: AllowedImageMime; readonly sizeBytes: number }
  | { readonly ok: false; readonly code: PrintUploadErrorCode; readonly message: string };

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Built-in starter print graphics (`Antigravity`, `Codex`, `Python`, `React`, `WearCraft`)
 * ready for immediate localized decal placement without external network fetches.
 */
export const STARTER_PRINT_ASSETS: readonly PrintAssetRecord[] = [
  {
    id: 'print-starter-antigravity',
    name: 'Antigravity',
    mimeType: 'image/svg+xml',
    source: 'starter',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#153D32"/>
            <stop offset="100%" stop-color="#B96C52"/>
          </linearGradient>
        </defs>
        <circle cx="128" cy="128" r="108" fill="none" stroke="url(#ag)" stroke-width="14"/>
        <path d="M128 42 L188 188 L156 188 L143 154 L113 154 L100 188 L68 188 Z" fill="url(#ag)"/>
        <polygon points="128,88 139,126 117,126" fill="#F7F3EF"/>
        <ellipse cx="128" cy="144" rx="92" ry="26" fill="none" stroke="#B96C52" stroke-width="8" transform="rotate(-18 128 144)"/>
      </svg>
    `),
  },
  {
    id: 'print-starter-codex',
    name: 'Codex',
    mimeType: 'image/svg+xml',
    source: 'starter',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect x="24" y="24" width="208" height="208" rx="44" fill="#1C1C19"/>
        <rect x="36" y="36" width="184" height="184" rx="34" fill="none" stroke="#A8D0B9" stroke-width="6"/>
        <path d="M92 92 L58 128 L92 164" fill="none" stroke="#F7F3EF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M164 92 L198 128 L164 164" fill="none" stroke="#F7F3EF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M140 80 L116 176" fill="none" stroke="#B96C52" stroke-width="14" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'print-starter-python',
    name: 'Python',
    mimeType: 'image/svg+xml',
    source: 'starter',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <path d="M126 36 C86 36 88 54 88 54 L88 78 L128 78 L128 86 L72 86 C72 86 46 83 46 124 C46 165 69 164 69 164 L84 164 L84 140 C84 140 83 116 108 116 L146 116 C146 116 168 116 168 94 L168 58 C168 58 171 36 126 36 Z" fill="#3776AB"/>
        <circle cx="105" cy="58" r="7" fill="#FFFFFF"/>
        <path d="M130 220 C170 220 168 202 168 202 L168 178 L128 178 L128 170 L184 170 C184 170 210 173 210 132 C210 91 187 92 187 92 L172 92 L172 116 C172 116 173 140 148 140 L110 140 C110 140 88 140 88 162 L88 198 C88 198 85 220 130 220 Z" fill="#FFD43B"/>
        <circle cx="151" cy="198" r="7" fill="#1C1C19"/>
      </svg>
    `),
  },
  {
    id: 'print-starter-react',
    name: 'React',
    mimeType: 'image/svg+xml',
    source: 'starter',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <circle cx="128" cy="128" r="20" fill="#00A3CC"/>
        <ellipse cx="128" cy="128" rx="98" ry="38" fill="none" stroke="#00A3CC" stroke-width="11"/>
        <ellipse cx="128" cy="128" rx="98" ry="38" fill="none" stroke="#00A3CC" stroke-width="11" transform="rotate(60 128 128)"/>
        <ellipse cx="128" cy="128" rx="98" ry="38" fill="none" stroke="#00A3CC" stroke-width="11" transform="rotate(120 128 128)"/>
      </svg>
    `),
  },
  {
    id: 'print-starter-wearcraft',
    name: 'WearCraft',
    mimeType: 'image/svg+xml',
    source: 'starter',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <circle cx="128" cy="128" r="104" fill="#153D32"/>
        <circle cx="128" cy="128" r="90" fill="none" stroke="#E5DED5" stroke-width="5"/>
        <path d="M62 88 L88 168 L112 110 L136 168 L162 88" fill="none" stroke="#F7F3EF" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M196 106 C188 94 172 94 166 106 C160 120 162 152 174 162 C184 170 194 164 198 154" fill="none" stroke="#B96C52" stroke-width="12" stroke-linecap="round"/>
      </svg>
    `),
  },
] as const;

export const INITIAL_GARMENT_PRINTS: readonly GarmentPrintLayer[] = [];

export function isAllowedPrintMime(mime: string): mime is AllowedImageMime {
  return (ALLOWED_IMAGE_MIMES as readonly string[]).includes(mime);
}

/** Validates uploaded print image MIME (`PNG`, `JPEG`, `WebP`) and size (`<= 10 MB`). */
export function validatePrintImageFile(file: {
  readonly type: string;
  readonly size: number;
}): PrintFileValidationResult {
  if (!isAllowedPrintMime(file.type)) {
    return {
      ok: false,
      code: 'INVALID_MIME_TYPE',
      message: `Unsupported image format "${file.type || 'unknown'}". Use PNG, JPEG, or WebP.`,
    };
  }
  if (file.size <= 0) {
    return {
      ok: false,
      code: 'EMPTY_FILE',
      message: 'Selected image file is empty.',
    };
  }
  if (file.size > MAX_PRINT_FILE_BYTES) {
    return {
      ok: false,
      code: 'PAYLOAD_TOO_LARGE',
      message: `Image exceeds the maximum allowed size of ${Math.round(MAX_PRINT_FILE_BYTES / (1024 * 1024))} MB.`,
    };
  }
  return { ok: true, mimeType: file.type, sizeBytes: file.size };
}

/** Reads a validated image `File` into a `PrintAssetRecord` data URL without mutating design state. */
export async function readUploadedPrintFile(
  file: File,
  idGenerator: () => string = () =>
    `print-upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
): Promise<
  | { readonly ok: true; readonly asset: PrintAssetRecord }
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
          message: 'Could not read the selected image file.',
        });
        return;
      }
      resolve({
        ok: true,
        asset: {
          id: idGenerator(),
          name: file.name || 'Uploaded print',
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
        message: 'Failed to read the selected image file.',
      });
    };
    reader.readAsDataURL(file);
  });
}

function isSupportedPrintPosition(value: string): value is PrintPosition {
  return (PRINT_POSITIONS as readonly string[]).includes(value);
}

function nextPrintId(prints: readonly GarmentPrintLayer[]): string {
  const used = new Set(prints.map((p) => p.id));
  let counter = prints.length + 1;
  while (used.has(`print-${counter}`)) {
    counter += 1;
  }
  return `print-${counter}`;
}

/**
 * Validates and executes all 7 localized print actions:
 * `add_print`, `replace_print`, `set_print_position`, `set_print_scale`,
 * `set_print_rotation`, `set_print_visibility`, and `remove_print`.
 */
export function executePrintAction(
  prints: readonly GarmentPrintLayer[],
  action: PrintAction,
  availableAssetIds: readonly string[],
  supportedPositions: readonly PrintPosition[] = PRINT_POSITIONS,
): PrintActionExecutionResult {
  if (action.type === 'add_print') {
    if (!action.assetId || !availableAssetIds.includes(action.assetId)) {
      return {
        ok: false,
        prints,
        code: 'INVALID_ASSET_ID',
        message: `Print asset "${action.assetId}" is not available.`,
      };
    }

    if (
      !isSupportedPrintPosition(action.position) ||
      !supportedPositions.includes(action.position)
    ) {
      return {
        ok: false,
        prints,
        code: 'UNSUPPORTED_REGION',
        message: `Print position "${String(action.position)}" is not supported on this garment.`,
      };
    }

    const scale = action.scale ?? 1;
    if (
      typeof scale !== 'number' ||
      !Number.isFinite(scale) ||
      scale < PRINT_SCALE_BOUNDS.min ||
      scale > PRINT_SCALE_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print scale must be between ${PRINT_SCALE_BOUNDS.min} and ${PRINT_SCALE_BOUNDS.max}.`,
      };
    }

    const rotation = action.rotation ?? 0;
    if (
      typeof rotation !== 'number' ||
      !Number.isFinite(rotation) ||
      rotation < PRINT_ROTATION_BOUNDS.min ||
      rotation > PRINT_ROTATION_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print rotation must be between ${PRINT_ROTATION_BOUNDS.min} and ${PRINT_ROTATION_BOUNDS.max} degrees.`,
      };
    }

    const offsetX = action.offsetX ?? 0;
    const offsetY = action.offsetY ?? 0;
    if (
      typeof offsetX !== 'number' ||
      !Number.isFinite(offsetX) ||
      offsetX < PRINT_OFFSET_BOUNDS.min ||
      offsetX > PRINT_OFFSET_BOUNDS.max ||
      typeof offsetY !== 'number' ||
      !Number.isFinite(offsetY) ||
      offsetY < PRINT_OFFSET_BOUNDS.min ||
      offsetY > PRINT_OFFSET_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print offset must be between ${PRINT_OFFSET_BOUNDS.min} and ${PRINT_OFFSET_BOUNDS.max}.`,
      };
    }

    const id = nextPrintId(prints);
    const nextLayer: GarmentPrintLayer = {
      id,
      assetId: action.assetId,
      position: action.position,
      offsetX,
      offsetY,
      scale,
      rotation,
      visible: action.visible ?? true,
    };

    return {
      ok: true,
      prints: [...prints, nextLayer],
      printId: id,
    };
  }

  const targetIndex = prints.findIndex((entry) => entry.id === action.printId);
  if (targetIndex < 0) {
    return {
      ok: false,
      prints,
      code: 'NOT_FOUND',
      message: `Print "${action.printId}" was not found.`,
    };
  }

  const existing = prints[targetIndex];

  if (action.type === 'replace_print') {
    if (!action.assetId || !availableAssetIds.includes(action.assetId)) {
      return {
        ok: false,
        prints,
        code: 'INVALID_ASSET_ID',
        message: `Print asset "${action.assetId}" is not available.`,
      };
    }
    const updated = prints.map((entry, idx) =>
      idx === targetIndex ? { ...entry, assetId: action.assetId } : entry,
    );
    return { ok: true, prints: updated, printId: existing.id };
  }

  if (action.type === 'set_print_position') {
    if (
      !isSupportedPrintPosition(action.position) ||
      !supportedPositions.includes(action.position)
    ) {
      return {
        ok: false,
        prints,
        code: 'UNSUPPORTED_REGION',
        message: `Print position "${String(action.position)}" is not supported on this garment.`,
      };
    }
    const nextOffsetX = action.offsetX ?? existing.offsetX;
    const nextOffsetY = action.offsetY ?? existing.offsetY;
    if (
      typeof nextOffsetX !== 'number' ||
      !Number.isFinite(nextOffsetX) ||
      nextOffsetX < PRINT_OFFSET_BOUNDS.min ||
      nextOffsetX > PRINT_OFFSET_BOUNDS.max ||
      typeof nextOffsetY !== 'number' ||
      !Number.isFinite(nextOffsetY) ||
      nextOffsetY < PRINT_OFFSET_BOUNDS.min ||
      nextOffsetY > PRINT_OFFSET_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print offset must be between ${PRINT_OFFSET_BOUNDS.min} and ${PRINT_OFFSET_BOUNDS.max}.`,
      };
    }
    const updated = prints.map((entry, idx) =>
      idx === targetIndex
        ? { ...entry, position: action.position, offsetX: nextOffsetX, offsetY: nextOffsetY }
        : entry,
    );
    return { ok: true, prints: updated, printId: existing.id };
  }

  if (action.type === 'set_print_scale') {
    if (
      typeof action.scale !== 'number' ||
      !Number.isFinite(action.scale) ||
      action.scale < PRINT_SCALE_BOUNDS.min ||
      action.scale > PRINT_SCALE_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print scale must be between ${PRINT_SCALE_BOUNDS.min} and ${PRINT_SCALE_BOUNDS.max}.`,
      };
    }
    const updated = prints.map((entry, idx) =>
      idx === targetIndex ? { ...entry, scale: action.scale } : entry,
    );
    return { ok: true, prints: updated, printId: existing.id };
  }

  if (action.type === 'set_print_rotation') {
    if (
      typeof action.rotation !== 'number' ||
      !Number.isFinite(action.rotation) ||
      action.rotation < PRINT_ROTATION_BOUNDS.min ||
      action.rotation > PRINT_ROTATION_BOUNDS.max
    ) {
      return {
        ok: false,
        prints,
        code: 'VALUE_OUT_OF_RANGE',
        message: `Print rotation must be between ${PRINT_ROTATION_BOUNDS.min} and ${PRINT_ROTATION_BOUNDS.max} degrees.`,
      };
    }
    const updated = prints.map((entry, idx) =>
      idx === targetIndex ? { ...entry, rotation: action.rotation } : entry,
    );
    return { ok: true, prints: updated, printId: existing.id };
  }

  if (action.type === 'set_print_visibility') {
    const updated = prints.map((entry, idx) =>
      idx === targetIndex ? { ...entry, visible: Boolean(action.visible) } : entry,
    );
    return { ok: true, prints: updated, printId: existing.id };
  }

  // remove_print
  return {
    ok: true,
    prints: prints.filter((_, idx) => idx !== targetIndex),
    printId: existing.id,
  };
}

/** Identifies uploaded print assets no longer referenced by any active print layer. */
export function findOrphanUploadedPrintAssets(
  uploadedAssets: readonly PrintAssetRecord[],
  activePrints: readonly GarmentPrintLayer[],
): readonly string[] {
  const referenced = new Set(activePrints.map((p) => p.assetId));
  return uploadedAssets
    .filter((asset) => asset.source === 'upload' && !referenced.has(asset.id))
    .map((asset) => asset.id);
}
