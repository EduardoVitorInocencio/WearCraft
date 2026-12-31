import { Badge, Button, IconButton, cn } from '../ui/index.ts';

export interface AIAssistantTriggerProps {
  readonly label: string;
  readonly open?: boolean;
  readonly busy?: boolean;
  readonly busyLabel?: string;
  readonly pendingProposalLabel?: string;
  readonly drawerId?: string;
  readonly disabled?: boolean;
  readonly compact?: boolean;
  readonly onToggle: () => void;
  readonly className?: string;
}

function AssistantMarkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-[18px] shrink-0">
      <path
        d="M10 2.5v2M5.5 7.5h9a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="11.5" r="1" fill="currentColor" />
      <circle cx="12" cy="11.5" r="1" fill="currentColor" />
    </svg>
  );
}

/**
 * WearCraft AIAssistantTrigger (Figma 11:364 desktop pill 168x40 / 18:18749 mobile 44x44).
 * Terracotta floating trigger that opens the conversation drawer implemented in P08.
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
  compact = false,
  onToggle,
  className,
}: AIAssistantTriggerProps) {
  if (compact) {
    return (
      <div className={cn('inline-flex items-center gap-1.5', className)}>
        <IconButton
          aria-label={label}
          aria-expanded={open}
          aria-controls={drawerId}
          aria-haspopup="dialog"
          variant="primary"
          shape="pill"
          loading={busy}
          disabled={disabled}
          onClick={onToggle}
          className="size-touch-target border-transparent bg-ai-accent text-on-primary shadow-md hover:opacity-95"
        >
          <AssistantMarkIcon />
        </IconButton>
        {pendingProposalLabel ? <Badge tone="accent">{pendingProposalLabel}</Badge> : null}
      </div>
    );
  }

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
        className="h-control rounded-pill border-transparent bg-ai-accent px-5 font-sans text-xs font-medium tracking-[0.2px] text-on-primary shadow-md hover:opacity-95"
      >
        <AssistantMarkIcon />
        <span>{label}</span>
        <span
          aria-hidden="true"
          className={cn(
            'text-xs transition-transform duration-150 ease-standard motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        >
          ⌃
        </span>
      </Button>
      {pendingProposalLabel ? <Badge tone="accent">{pendingProposalLabel}</Badge> : null}
    </div>
  );
}
