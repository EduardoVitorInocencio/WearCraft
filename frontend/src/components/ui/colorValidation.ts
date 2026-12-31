/**
 * Pure, business-independent HEX and RGB color parsing and validation helpers.
 * Supports `#RGB`, `#RRGGBB`, `rgb(r, g, b)`, and `r, g, b` inputs.
 */

export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export type ColorValidationErrorCode = 'EMPTY' | 'INVALID_FORMAT' | 'OUT_OF_RANGE';

export type ColorParseResult =
  | { readonly ok: true; readonly hex: string; readonly rgb: RgbColor }
  | { readonly ok: false; readonly code: ColorValidationErrorCode };

const SHORT_HEX_REGEX = /^#([0-9a-fA-F]{3})$/;
const FULL_HEX_REGEX = /^#([0-9a-fA-F]{6})$/;
const RGB_FUNC_REGEX = /^rgb\(\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/i;
const RGB_TRIPLE_REGEX = /^(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)$/;

function isValidChannel(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 255;
}

export function isValidHexColor(value: string): boolean {
  const trimmed = value.trim();
  return SHORT_HEX_REGEX.test(trimmed) || FULL_HEX_REGEX.test(trimmed);
}

export function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  const shortMatch = SHORT_HEX_REGEX.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1]!.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const fullMatch = FULL_HEX_REGEX.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1]}`.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) {
    return null;
  }
  return {
    r: Number.parseInt(normalized.slice(1, 3), 16),
    g: Number.parseInt(normalized.slice(3, 5), 16),
    b: Number.parseInt(normalized.slice(5, 7), 16),
  };
}

export function rgbToHex(rgb: RgbColor): string | null {
  if (!isValidChannel(rgb.r) || !isValidChannel(rgb.g) || !isValidChannel(rgb.b)) {
    return null;
  }
  const toHex = (channel: number) => channel.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function formatRgb(rgb: RgbColor): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

export function parseColorInput(raw: string): ColorParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, code: 'EMPTY' };
  }

  const normalizedHex = normalizeHexColor(trimmed);
  if (normalizedHex) {
    const rgb = hexToRgb(normalizedHex);
    if (rgb) {
      return { ok: true, hex: normalizedHex, rgb };
    }
  }

  const rgbMatch = RGB_FUNC_REGEX.exec(trimmed) ?? RGB_TRIPLE_REGEX.exec(trimmed);
  if (rgbMatch) {
    const r = Number.parseInt(rgbMatch[1]!, 10);
    const g = Number.parseInt(rgbMatch[2]!, 10);
    const b = Number.parseInt(rgbMatch[3]!, 10);
    if (!isValidChannel(r) || !isValidChannel(g) || !isValidChannel(b)) {
      return { ok: false, code: 'OUT_OF_RANGE' };
    }
    const hex = rgbToHex({ r, g, b });
    if (hex) {
      return { ok: true, hex, rgb: { r, g, b } };
    }
  }

  return { ok: false, code: 'INVALID_FORMAT' };
}

/**
 * Computes whether light or dark icon contrast is better on top of a given hex swatch.
 */
export function getContrastToneForHex(hex: string): 'light' | 'dark' {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    return 'dark';
  }
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.58 ? 'dark' : 'light';
}
