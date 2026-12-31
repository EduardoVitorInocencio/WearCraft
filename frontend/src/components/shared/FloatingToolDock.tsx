import { useRef, type KeyboardEvent, type ReactNode } from 'react';

import { IconButton, Tooltip, TooltipProvider, cn } from '../ui/index.ts';
import type { StudioToolId } from './domainTypes.ts';

export interface FloatingToolOption {
  readonly id: StudioToolId;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
}

export interface FloatingToolDockProps {
  readonly tools: readonly FloatingToolOption[];
  readonly activeTool: StudioToolId | null;
  readonly onSelectTool: (toolId: StudioToolId) => void;
  readonly orientation?: 'vertical' | 'horizontal';
  readonly ariaLabel?: string;
  readonly className?: string;
}

function DefaultToolIcon({ id }: { readonly id: StudioToolId }) {
  switch (id) {
    case 'select':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M4 3l11 6-5 2-2 5-4-13Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'colors':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="8" cy="8.5" r="1.2" fill="currentColor" />
          <circle cx="12" cy="8.5" r="1.2" fill="currentColor" />
          <circle cx="10" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'materials':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M3.5 7.5 10 4l6.5 3.5L10 11 3.5 7.5Zm0 5L10 16l6.5-3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'prints':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <rect
            x="3.5"
            y="4"
            width="13"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="m6 13 2.5-3 2.5 2.5 2-2 2 2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'patterns':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M4 4h4v4H4V4Zm8 0h4v4h-4V4ZM4 12h4v4H4v-4Zm8 0h4v4h-4v-4Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'lighting':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'reset':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M4 10a6 6 0 1 0 1.8-4.3L4 7.5M4 4v3.5h3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

/**
 * WearCraft FloatingToolDock (Figma 11:104 / 7:1505).
 * Selects one active studio tool at a time with full keyboard arrow/Home/End navigation
 * and reachable 44px mobile touch targets.
 */
export function FloatingToolDock({
  tools,
  activeTool,
  onSelectTool,
  orientation = 'vertical',
  ariaLabel = 'Studio tools',
  className,
}: FloatingToolDockProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function focusEnabledIndex(startIndex: number, step: 1 | -1): void {
    const count = tools.length;
    for (let offset = 1; offset <= count; offset += 1) {
      const candidateIndex = (startIndex + step * offset + count) % count;
      const candidate = tools[candidateIndex];
      if (candidate && !candidate.disabled) {
        buttonRefs.current[candidateIndex]?.focus();
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>, currentIndex: number): void {
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    if (event.key === nextKey) {
      event.preventDefault();
      focusEnabledIndex(currentIndex, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      focusEnabledIndex(currentIndex, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusEnabledIndex(-1, 1);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusEnabledIndex(tools.length, -1);
    }
  }

  return (
    <TooltipProvider>
      <div
        role="toolbar"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        className={cn(
          'inline-flex gap-1 rounded-pill border border-border bg-surface-elevated p-2 shadow-md',
          orientation === 'vertical'
            ? 'flex-col items-center'
            : 'flex-row items-center overflow-x-auto',
          className,
        )}
      >
        {tools.map((tool, index) => {
          const isSelected = activeTool === tool.id;
          return (
            <Tooltip
              key={tool.id}
              content={tool.label}
              side={orientation === 'vertical' ? 'right' : 'top'}
            >
              <IconButton
                ref={(node) => {
                  buttonRefs.current[index] = node;
                }}
                aria-label={tool.label}
                variant="ghost"
                shape="pill"
                active={isSelected}
                disabled={tool.disabled}
                onClick={() => onSelectTool(tool.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  'size-touch-target shrink-0',
                  isSelected
                    ? 'border-2 border-ring bg-surface-container text-foreground hover:bg-surface-container'
                    : 'border border-transparent bg-surface text-foreground hover:bg-surface-container',
                )}
              >
                {tool.icon ?? <DefaultToolIcon id={tool.id} />}
              </IconButton>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
