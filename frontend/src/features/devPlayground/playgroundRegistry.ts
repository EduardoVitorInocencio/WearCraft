import type { ReactNode } from 'react';

import type { ThemeMode } from '../../utils/theme.ts';
import type { PlaygroundLocale } from './playgroundCopy.ts';

/**
 * Compile-time sentinel used by automated build tests to prove that
 * `features/devPlayground/` is completely excluded from production bundles.
 */
export const DEV_PLAYGROUND_BUILD_MARKER = 'WEARCRAFT_DEV_PLAYGROUND_ONLY';

export const PLAYGROUND_CATEGORIES = ['foundations', 'primitives', 'wearcraft'] as const;

export type PlaygroundCategory = (typeof PLAYGROUND_CATEGORIES)[number];

export interface PlaygroundRenderContext {
  readonly locale: PlaygroundLocale;
  readonly theme: ThemeMode;
}

export interface PlaygroundVariant {
  readonly id: string;
  readonly label: Readonly<Record<PlaygroundLocale, string>>;
  readonly description?: Readonly<Record<PlaygroundLocale, string>>;
  readonly render: (context: PlaygroundRenderContext) => ReactNode;
}

export interface PlaygroundEntry {
  readonly id: string;
  readonly name: string;
  readonly category: PlaygroundCategory;
  readonly status: 'available' | 'planned';
  readonly taskRef: string;
  readonly sourcePath?: string;
  readonly description: Readonly<Record<PlaygroundLocale, string>>;
  readonly variants: readonly PlaygroundVariant[];
}

export interface PlaygroundRegistryValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export function validatePlaygroundRegistry(
  entries: readonly PlaygroundEntry[],
): PlaygroundRegistryValidationResult {
  const errors: string[] = [];
  const seenEntryIds = new Set<string>();

  for (const entry of entries) {
    if (!entry.id.trim()) {
      errors.push('Playground entry id must not be empty.');
    } else if (seenEntryIds.has(entry.id)) {
      errors.push(`Duplicate playground entry id: "${entry.id}".`);
    } else {
      seenEntryIds.add(entry.id);
    }

    if (!entry.name.trim()) {
      errors.push(`Playground entry "${entry.id}" must declare a non-empty name.`);
    }

    if (!entry.description.en.trim() || !entry.description['pt-BR'].trim()) {
      errors.push(`Playground entry "${entry.id}" must provide both en and pt-BR descriptions.`);
    }

    if (entry.status === 'available' && entry.variants.length === 0) {
      errors.push(`Available playground entry "${entry.id}" must register at least one variant.`);
    }

    const seenVariantIds = new Set<string>();
    for (const variant of entry.variants) {
      if (!variant.id.trim()) {
        errors.push(`Entry "${entry.id}" contains a variant with an empty id.`);
      } else if (seenVariantIds.has(variant.id)) {
        errors.push(`Duplicate variant id "${variant.id}" in entry "${entry.id}".`);
      } else {
        seenVariantIds.add(variant.id);
      }

      if (!variant.label.en.trim() || !variant.label['pt-BR'].trim()) {
        errors.push(
          `Variant "${variant.id}" in entry "${entry.id}" must provide both en and pt-BR labels.`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
