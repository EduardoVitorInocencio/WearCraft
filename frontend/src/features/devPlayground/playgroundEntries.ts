import { FOUNDATION_PLAYGROUND_ENTRIES } from './foundationShowcases.tsx';
import type { PlaygroundEntry } from './playgroundRegistry.ts';
import { PRIMITIVE_PLAYGROUND_ENTRIES } from './primitiveShowcases.tsx';
import { WEARCRAFT_PLAYGROUND_ENTRIES } from './wearcraftShowcases.tsx';

export const PLAYGROUND_ENTRIES: readonly PlaygroundEntry[] = [
  ...FOUNDATION_PLAYGROUND_ENTRIES,
  ...PRIMITIVE_PLAYGROUND_ENTRIES,
  ...WEARCRAFT_PLAYGROUND_ENTRIES,
];
