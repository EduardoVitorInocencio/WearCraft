import { Badge, Button, cn } from '../ui/index.ts';

export interface AIAssistantTriggerProps {
  readonly label: string;
  readonly open?: boolean;
  readonly busy?: boolean;
  readonly busyLabel?: string;
  readonly pendingProposalLabel?: string;
  readonly drawerId?: string;
  readonly disabled?: boolean;
  readonly onToggle: () => void;
  readonly className?: string;
}

/**
 * WearCraft AIAssistantTrigger (Figma 11:364, 168x40).
 * Bottom floating trigger that opens the conversation drawer implemented in P08.
 * It holds no conversation logic: it only reports open/busy/pending-proposal state.
 */
export function AIAssistantTrigger({
  label,
  open = false,
  busy = false,
  busyLabel,
  pendingProposalLabel,
  drawerId,
  disabled = false,
  onToggle,
  className,
}: AIAssistantTriggerProps) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <Button
        variant="primary"
        size="md"
        aria-expanded={open}
        aria-controls={drawerId}
        aria-haspopup="dialog"
        loading={busy}
        loadingLabel={busyLabel}
        disabled={disabled}
        onClick={onToggle}
        className="rounded-pill shadow-md"
      >
        <span aria-hidden="true">✦</span>
        {label}
      </Button>
      {pendingProposalLabel ? <Badge tone="accent">{pendingProposalLabel}</Badge> : null}
    </div>
  );
}
