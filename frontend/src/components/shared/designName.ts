export const DESIGN_NAME_MAX_LENGTH = 60;

export type DesignNameError = 'empty' | 'too-long' | null;

/** Pure validation for design names (rename dialog); no UI or storage coupling. */
export function validateDesignName(rawName: string): DesignNameError {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    return 'empty';
  }
  if (trimmed.length > DESIGN_NAME_MAX_LENGTH) {
    return 'too-long';
  }
  return null;
}
