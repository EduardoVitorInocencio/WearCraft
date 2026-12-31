import {
  ActionDropdown,
  Badge,
  Button,
  IconButton,
  StatusBanner,
  SurfaceCard,
  type ActionDropdownItem,
} from '../ui/index.ts';

export type SavedDesignCardState = 'ready' | 'loading' | 'error';

export interface SavedDesignSummary {
  readonly id: string;
  readonly name: string;
  readonly updatedLabel: string;
  readonly thumbnailUrl?: string;
  readonly garmentLabel: string;
}

export interface SavedDesignCardLabels {
  readonly editLabel: string;
  readonly menuTriggerLabel: string;
  readonly menuLabel: string;
  readonly renameLabel: string;
  readonly duplicateLabel: string;
  readonly exportLabel: string;
  readonly deleteLabel: string;
  readonly loadingTitle: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retryLabel: string;
  readonly thumbnailFallbackLabel: string;
}

const DEFAULT_LABELS: SavedDesignCardLabels = {
  editLabel: 'Edit',
  menuTriggerLabel: 'Design actions',
  menuLabel: 'Design actions',
  renameLabel: 'Rename',
  duplicateLabel: 'Duplicate',
  exportLabel: 'Export',
  deleteLabel: 'Delete',
  loadingTitle: 'Loading design',
  errorTitle: 'Design could not be loaded',
  errorDescription: 'Try again. Your saved design is unchanged.',
  retryLabel: 'Try again',
  thumbnailFallbackLabel: 'No preview available',
};

export interface SavedDesignCardProps {
  readonly design: SavedDesignSummary;
  readonly state?: SavedDesignCardState;
  readonly onEdit: (designId: string) => void;
  readonly onRename: (designId: string) => void;
  readonly onDuplicate: (designId: string) => void;
  readonly onExport: (designId: string) => void;
  readonly onDelete: (designId: string) => void;
  readonly onRetry?: (designId: string) => void;
  readonly labels?: Partial<SavedDesignCardLabels>;
  readonly className?: string;
}

/**
 * WearCraft SavedDesignCard (Figma 11:389 / 7:1525, 368x419).
 * Gallery card for one saved T-shirt design. Destructive/rename flows are delegated to
 * the callers through the dialogs in DesignDialogs.tsx; the card never deletes by itself.
 */
export function SavedDesignCard({
  design,
  state = 'ready',
  onEdit,
  onRename,
  onDuplicate,
  onExport,
  onDelete,
  onRetry,
  labels,
  className,
}: SavedDesignCardProps) {
  const copy: SavedDesignCardLabels = { ...DEFAULT_LABELS, ...labels };

  if (state === 'loading') {
    return (
      <SurfaceCard as="article" aria-label={copy.loadingTitle} className={className}>
        <StatusBanner tone="loading" title={copy.loadingTitle} />
      </SurfaceCard>
    );
  }

  if (state === 'error') {
    return (
      <SurfaceCard as="article" aria-label={copy.errorTitle} className={className}>
        <StatusBanner
          tone="error"
          title={copy.errorTitle}
          description={copy.errorDescription}
          action={
            onRetry ? (
              <Button size="sm" variant="secondary" onClick={() => onRetry(design.id)}>
                {copy.retryLabel}
              </Button>
            ) : undefined
          }
        />
      </SurfaceCard>
    );
  }

  const items: readonly ActionDropdownItem[] = [
    { id: 'rename', label: copy.renameLabel, onSelect: () => onRename(design.id) },
    { id: 'duplicate', label: copy.duplicateLabel, onSelect: () => onDuplicate(design.id) },
    { id: 'export', label: copy.exportLabel, onSelect: () => onExport(design.id) },
    {
      id: 'delete',
      label: copy.deleteLabel,
      tone: 'destructive',
      separatorBefore: true,
      onSelect: () => onDelete(design.id),
    },
  ];

  return (
    <SurfaceCard
      as="article"
      aria-label={design.name}
      interactive
      className={`flex flex-col gap-3 ${className ?? ''}`}
    >
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-card border border-border bg-surface-container">
        {design.thumbnailUrl ? (
          <img
            src={design.thumbnailUrl}
            alt={design.name}
            className="size-full object-contain"
            loading="lazy"
          />
        ) : (
          <span className="text-xs text-foreground-muted">{copy.thumbnailFallbackLabel}</span>
        )}
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">{design.name}</h3>
          <p className="text-xs text-foreground-muted">{design.updatedLabel}</p>
        </div>
        <Badge tone="neutral" size="sm">
          {design.garmentLabel}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="primary" onClick={() => onEdit(design.id)}>
          {copy.editLabel}
        </Button>
        <ActionDropdown
          menuLabel={copy.menuLabel}
          items={items}
          trigger={
            <IconButton aria-label={copy.menuTriggerLabel} variant="secondary">
              <span>⋯</span>
            </IconButton>
          }
        />
      </div>
    </SurfaceCard>
  );
}
