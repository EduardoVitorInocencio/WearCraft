import type { ReactNode } from 'react';

import {
  Badge,
  PanelContainer,
  type PanelPresentation,
  type PanelSheetState,
  type PanelSize,
} from '../ui/index.ts';
import type { StudioPanelId } from './domainTypes.ts';

export interface ContextualInspectorProps {
  readonly activeTool: StudioPanelId | null;
  readonly title: string;
  readonly subtitle?: string;
  readonly headerIcon?: ReactNode;
  readonly targetRegionLabel?: string;
  readonly presentation?: PanelPresentation;
  readonly size?: PanelSize;
  readonly sheetState?: PanelSheetState;
  readonly onToggleSheetState?: () => void;
  readonly sheetToggleLabel?: string;
  readonly sheetStatusLabel?: string;
  readonly onClose: () => void;
  readonly closeLabel?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * WearCraft ContextualInspector (Figma 11:252 / 18:13221 / 18:25578).
 * Displays only the settings for the currently active studio tool,
 * supporting desktop floating (320px / 384px) and mobile bottom-sheet presentations.
 */
export function ContextualInspector({
  activeTool,
  title,
  subtitle,
  headerIcon,
  targetRegionLabel,
  presentation = 'floating',
  size = 'inspector',
  sheetState = 'partial',
  onToggleSheetState,
  sheetToggleLabel,
  sheetStatusLabel,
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
      size={size}
      sheetState={sheetState}
      onToggleSheetState={onToggleSheetState}
      sheetToggleLabel={sheetToggleLabel}
      sheetStatusLabel={sheetStatusLabel}
      title={title}
      subtitle={subtitle}
      headerIcon={headerIcon}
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
