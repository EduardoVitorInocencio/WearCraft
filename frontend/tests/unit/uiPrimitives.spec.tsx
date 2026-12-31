import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
  Badge,
  Button,
  IconButton,
  PanelContainer,
  PopoverPanel,
  SegmentedTabs,
  SelectField,
  StatusBanner,
  SurfaceCard,
  Tooltip,
  TooltipProvider,
  type PanelSheetState,
} from '../../src/components/ui/index.ts';

describe('Reusable UI primitives (P04-T001)', () => {
  it('renders floating and collapsible mobile sheet PanelContainer with dismiss control', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    function ControlledSheet() {
      const [sheetState, setSheetState] = useState<PanelSheetState>('partial');
      return (
        <PanelContainer
          presentation="sheet"
          sheetState={sheetState}
          onToggleSheetState={() =>
            setSheetState((prev) =>
              prev === 'collapsed' ? 'partial' : prev === 'partial' ? 'expanded' : 'collapsed',
            )
          }
          sheetToggleLabel="Resize inspector sheet"
          title="Material settings"
          subtitle="Adjust surface finish"
          headerBadge={<Badge tone="accent">Preview</Badge>}
          closeLabel="Close material panel"
          onClose={onClose}
          footer={<Button size="sm">Done</Button>}
        >
          <p>Panel body content</p>
        </PanelContainer>
      );
    }

    render(<ControlledSheet />);

    const panel = screen.getByRole('region', { name: 'Material settings' });
    expect(panel).toHaveAttribute('data-presentation', 'sheet');
    expect(panel).toHaveAttribute('data-sheet-state', 'partial');
    expect(screen.getByText('Panel body content')).toBeInTheDocument();

    const resizeBtn = screen.getByRole('button', { name: 'Resize inspector sheet' });
    await user.click(resizeBtn);
    expect(panel).toHaveAttribute('data-sheet-state', 'expanded');
    expect(resizeBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(resizeBtn);
    expect(panel).toHaveAttribute('data-sheet-state', 'collapsed');
    expect(screen.queryByText('Panel body content')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close material panel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders SurfaceCard, Badge, and StatusBanner with proper ARIA status/alert roles', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <SurfaceCard as="article" tone="elevated" interactive>
        <Badge tone="success">Saved</Badge>
        <StatusBanner tone="loading" title="Loading asset" description="Preparing preview..." />
        <StatusBanner
          tone="error"
          title="Upload failed"
          description="File exceeds 10 MB limit."
          action={
            <Button size="sm" variant="secondary" onClick={onRetry}>
              Retry
            </Button>
          }
        />
      </SurfaceCard>,
    );

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByText('Saved')).toBeInTheDocument();

    const loadingStatus = screen.getByRole('status');
    expect(loadingStatus).toHaveAttribute('aria-busy', 'true');
    expect(loadingStatus).toHaveTextContent('Loading asset');

    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toHaveTextContent('Upload failed');
    await user.click(within(errorAlert).getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('switches SegmentedTabs via keyboard arrows and click', async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();

    render(
      <SegmentedTabs
        ariaLabel="Detail level"
        defaultValue="basic"
        onValueChange={onTabChange}
        items={[
          { id: 'basic', label: 'Basic', content: <p>Basic panel</p> },
          { id: 'advanced', label: 'Advanced', content: <p>Advanced panel</p> },
          { id: 'locked', label: 'Locked', disabled: true, content: <p>Locked panel</p> },
        ]}
      />,
    );

    expect(screen.getByText('Basic panel')).toBeInTheDocument();

    const basicTab = screen.getByRole('tab', { name: 'Basic' });
    basicTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Advanced' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Advanced panel')).toBeInTheDocument();
    expect(onTabChange).toHaveBeenCalledWith('advanced');
  });

  it('renders SelectField with label, validation error, and option selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <SelectField
        label="Lighting preset"
        defaultValue="studio"
        onValueChange={onSelect}
        errorText="Please verify lighting preset."
        options={[
          { value: 'studio', label: 'Neutral studio' },
          { value: 'warm', label: 'Warm daylight' },
          { value: 'night', label: 'Night (disabled)', disabled: true },
        ]}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Lighting preset' });
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Please verify lighting preset.');

    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: 'Warm daylight' }));
    expect(onSelect).toHaveBeenCalledWith('warm');
  });

  it('opens and dismisses PopoverPanel via Escape and renders Tooltip on focus', async () => {
    const user = userEvent.setup();

    render(
      <TooltipProvider delayDuration={0}>
        <div>
          <PopoverPanel
            trigger={<Button variant="secondary">Open details</Button>}
            title="Layer metadata"
            closeLabel="Close details"
            showClose
          >
            <p>Metadata body</p>
          </PopoverPanel>

          <Tooltip content="Reset camera view">
            <IconButton aria-label="Reset camera view">
              <span>R</span>
            </IconButton>
          </Tooltip>
        </div>
      </TooltipProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Open details' }));
    expect(screen.getByText('Metadata body')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByText('Metadata body')).not.toBeInTheDocument();

    const iconBtn = screen.getByRole('button', { name: 'Reset camera view' });
    iconBtn.focus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Reset camera view');
  });
});
