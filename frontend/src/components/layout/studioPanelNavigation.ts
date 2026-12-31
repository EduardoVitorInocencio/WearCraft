import type { StudioPanelId, StudioToolId } from '../shared/domainTypes.ts';

export const SHELL_DOCK_TOOLS = [
  'select',
  'colors',
  'materials',
  'prints',
  'patterns',
  'lighting',
] as const satisfies readonly StudioToolId[];

export function isDockPanel(id: StudioPanelId | null): id is (typeof SHELL_DOCK_TOOLS)[number] {
  return id !== null && (SHELL_DOCK_TOOLS as readonly string[]).includes(id);
}
