/**
 * Shared WearCraft domain UI constants and types (MVP T-shirt scope only).
 * Kept in a pure TypeScript module so `.tsx` component files stay Fast-Refresh clean.
 */

export const STUDIO_TOOL_IDS = [
  'select',
  'colors',
  'materials',
  'prints',
  'patterns',
  'lighting',
  'reset',
] as const;

export type StudioToolId = (typeof STUDIO_TOOL_IDS)[number];

/** Shell-only panel destinations beyond the garment editing dock. */
export type StudioPanelId = StudioToolId | 'camera' | 'assistant' | 'save-export' | 'preferences';

export const MVP_FABRIC_IDS = ['cotton', 'ribbed', 'pique'] as const;

export type FabricMaterialId = (typeof MVP_FABRIC_IDS)[number];

export const GARMENT_VIEW_ANGLES = ['front', 'back'] as const;

export type GarmentViewAngle = (typeof GARMENT_VIEW_ANGLES)[number];

export const MVP_EXPORT_FORMATS = ['png', 'json', 'zip'] as const;

export type ExportFormatId = (typeof MVP_EXPORT_FORMATS)[number];
