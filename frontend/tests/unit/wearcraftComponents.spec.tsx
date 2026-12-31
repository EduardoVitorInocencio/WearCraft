import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  DeleteDesignDialog,
  ExportConfiguration,
  FloatingToolDock,
  GarmentViewportFrame,
  MaterialControls,
  RenameDesignDialog,
} from '../../src/components/shared/index.ts';

describe('WearCraft shared components (P04-T002)', () => {
  it('navigates the tool dock by keyboard and skips disabled tools', async () => {
    const user = userEvent.setup();
    const onSelectTool = vi.fn();
    render(
      <FloatingToolDock
        activeTool="select"
        onSelectTool={onSelectTool}
        tools={[
          { id: 'select', label: 'Select' },
          { id: 'colors', label: 'Colors', disabled: true },
          { id: 'materials', label: 'Materials' },
        ]}
      />,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Studio tools' });
    const select = within(toolbar).getByRole('button', { name: 'Select' });
    select.focus();
    await user.keyboard('{ArrowDown}');
    expect(within(toolbar).getByRole('button', { name: 'Materials' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onSelectTool).toHaveBeenCalledWith('materials');
    await user.keyboard('{Home}');
    expect(select).toHaveFocus();
    await user.keyboard('{End}');
    expect(within(toolbar).getByRole('button', { name: 'Materials' })).toHaveFocus();
  });

  it('blocks material editing for an unavailable region', () => {
    const onSelectFabric = vi.fn();
    render(
      <MaterialControls
        regionSupported={false}
        fabrics={[{ id: 'cotton', name: 'Cotton', summary: 'Matte' }]}
        selectedFabricId="cotton"
        pbrValues={{ roughness: 0.7, sheen: 0.2, normalScale: 1 }}
        onSelectFabric={onSelectFabric}
        onChangePbr={vi.fn()}
      />,
    );
    expect(screen.getByText('Region unavailable on this model')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cotton' })).not.toBeInTheDocument();
    expect(onSelectFabric).not.toHaveBeenCalled();
  });

  it('shows viewport errors and allows retry while camera controls stay disabled', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onAngleChange = vi.fn();
    render(
      <GarmentViewportFrame
        status="error"
        angle="front"
        onAngleChange={onAngleChange}
        onRetry={onRetry}
      >
        <span>Garment content</span>
      </GarmentViewportFrame>,
    );
    expect(screen.getByText('Garment could not be displayed')).toBeInTheDocument();
    expect(screen.queryByText('Garment content')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(onAngleChange).not.toHaveBeenCalled();
  });

  it('validates rename input and requires explicit delete confirmation', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const onDelete = vi.fn();
    const { rerender } = render(
      <RenameDesignDialog
        open
        onOpenChange={vi.fn()}
        initialName="Existing"
        title="Rename design"
        fieldLabel="Design name"
        submitLabel="Save name"
        cancelLabel="Cancel"
        closeLabel="Close dialog"
        emptyErrorText="Name is required."
        tooLongErrorText="Name is too long."
        onSubmit={onRename}
      />,
    );
    await user.clear(screen.getByRole('textbox', { name: 'Design name' }));
    await user.click(screen.getByRole('button', { name: 'Save name' }));
    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(onRename).not.toHaveBeenCalled();
    await user.type(screen.getByRole('textbox', { name: 'Design name' }), '  New name  ');
    await user.click(screen.getByRole('button', { name: 'Save name' }));
    expect(onRename).toHaveBeenCalledWith('New name');

    rerender(
      <DeleteDesignDialog
        open
        onOpenChange={vi.fn()}
        designName="Existing"
        title="Delete design?"
        description="This cannot be undone."
        cancelLabel="Cancel"
        confirmLabel="Delete"
        onConfirm={onDelete}
      />,
    );
    expect(screen.getByText(/Existing/)).toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('blocks an unavailable export format and reports missing assets', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    render(
      <ExportConfiguration
        formats={[
          { id: 'png', name: 'PNG', description: 'Preview image' },
          {
            id: 'zip',
            name: 'ZIP',
            description: 'Design package',
            unavailableReason: 'Asset missing',
          },
        ]}
        selectedFormat="zip"
        onSelectFormat={vi.fn()}
        angle="front"
        angleDisplay="Front"
        materialSummary="Cotton"
        missingAssetNames={['print.png']}
        onExport={onExport}
      />,
    );
    expect(screen.getByRole('radio', { name: /ZIP/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('print.png')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export' })).toBeDisabled();
    expect(onExport).not.toHaveBeenCalled();
    await user.click(screen.getByRole('radio', { name: /PNG/ }));
  });
});
