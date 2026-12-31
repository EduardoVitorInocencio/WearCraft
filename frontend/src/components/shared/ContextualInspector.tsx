import type { ReactNode } from 'react';

import {
  Badge,
  PanelContainer,
  type PanelPresentation,
  type PanelSheetState,
} from '../ui/index.ts';
import type { StudioPanelId } from './domainTypes.ts';

export interface ContextualInspectorProps {
  readonly activeTool: StudioPanelId | null;
  readonly title: string;
  readonly subtitle?: string;
  readonly targetRegionLabel?: string;
  readonly presentation?: PanelPresentation;
  readonly sheetState?: PanelSheetState;
  readonly onToggleSheetState?: () => void;
  readonly sheetToggleLabel?: string;
  readonly onClose: () => void;
  readonly closeLabel?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * WearCraft ContextualInspector (Figma 11:252 / 18:9023 / 18:9036).
 * Displays only the settings for the currently active studio tool,
 * supporting desktop floating (320px) and mobile bottom-sheet presentations.
 */
export function ContextualInspector({
  activeTool,
  title,
  subtitle,
  targetRegionLabel,
  presentation = 'floating',
  sheetState = 'partial',
  onToggleSheetState,
  sheetToggleLabel,
  onClose,
  closeLabel = 'Close inspector',
  footer,
  children,
  className,
}: ContextualInspectorProps) {
  if (!activeTool) {
    return null;
  }

  return (
    <PanelContainer
      open={true}
      presentation={presentation}
      size="inspector"
      sheetState={sheetState}
      onToggleSheetState={onToggleSheetState}
      sheetToggleLabel={sheetToggleLabel}
      title={title}
      subtitle={subtitle}
      headerBadge={
        targetRegionLabel ? <Badge tone="neutral">{targetRegionLabel}</Badge> : undefined
      }
      onClose={onClose}
      closeLabel={closeLabel}
      footer={footer}
      className={className}
    >
      <div data-active-tool={activeTool}>{children}</div>
    </PanelContainer>
  );
}
