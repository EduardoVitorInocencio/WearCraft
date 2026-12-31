import type { StudioPanelId, StudioToolId } from '../shared/domainTypes.ts';

export const SHELL_DOCK_TOOLS = [
  'select',
  'colors',
  'materials',
  'prints',
  'patterns',
  'lighting',
] as const satisfies readonly StudioToolId[];

export const SHELL_UTILITY_PANELS = [
  'camera',
  'save-export',
  'preferences',
  'assistant',
] as const satisfies readonly StudioPanelId[];

export function isDockPanel(id: StudioPanelId | null): id is StudioToolId {
  return id !== null && (SHELL_DOCK_TOOLS as readonly string[]).includes(id);
}
