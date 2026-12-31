/**
 * Recursive locale key parity verification utilities (ADR-016).
 * Detects missing translations, orphan keys, and empty string values between `en` and `pt-BR`.
 */

export interface LocaleParityReport {
  readonly valid: boolean;
  readonly missingInTarget: readonly string[];
  readonly extraInTarget: readonly string[];
  readonly emptyValues: readonly string[];
}

export function collectLocaleLeafKeys(
  node: Record<string, unknown>,
  prefix = '',
): Map<string, string> {
  const leaves = new Map<string, string>();

  for (const [key, value] of Object.entries(node)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const nested = collectLocaleLeafKeys(value as Record<string, unknown>, fullKey);
      for (const [nestedKey, nestedValue] of nested.entries()) {
        leaves.set(nestedKey, nestedValue);
      }
    } else if (typeof value === 'string') {
      leaves.set(fullKey, value);
    } else {
      leaves.set(fullKey, String(value ?? ''));
    }
  }

  return leaves;
}

export function checkLocaleParity(
  referenceLocale: Record<string, unknown>,
  targetLocale: Record<string, unknown>,
): LocaleParityReport {
  const refLeaves = collectLocaleLeafKeys(referenceLocale);
  const targetLeaves = collectLocaleLeafKeys(targetLocale);

  const missingInTarget: string[] = [];
  const extraInTarget: string[] = [];
  const emptyValues: string[] = [];

  for (const [key, value] of refLeaves.entries()) {
    if (!value.trim()) {
      emptyValues.push(`en:${key}`);
    }
    if (!targetLeaves.has(key)) {
      missingInTarget.push(key);
    }
  }

  for (const [key, value] of targetLeaves.entries()) {
    if (!value.trim()) {
      emptyValues.push(`pt-BR:${key}`);
    }
    if (!refLeaves.has(key)) {
      extraInTarget.push(key);
    }
  }

  return {
    valid: missingInTarget.length === 0 && extraInTarget.length === 0 && emptyValues.length === 0,
    missingInTarget,
    extraInTarget,
    emptyValues,
  };
}
