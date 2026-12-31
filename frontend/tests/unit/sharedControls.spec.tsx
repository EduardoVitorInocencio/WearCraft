import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
  ActionDropdown,
  Button,
  ColorPicker,
  ConfirmDialog,
  IconButton,
  ModalDialog,
  QuickColorPalette,
  RangeSlider,
  TextField,
  ToggleSwitch,
  type ColorSwatchOption,
} from '../../src/components/ui/index.ts';
import { GARMENT_SWATCH_TOKENS } from '../../src/styles/tokens.ts';

const SWATCHES: readonly ColorSwatchOption[] = [
  { id: 'olive', name: 'Olive', hex: GARMENT_SWATCH_TOKENS.olive },
  { id: 'navy', name: 'Navy', hex: GARMENT_SWATCH_TOKENS.navy },
  { id: 'ivory', name: 'Ivory', hex: GARMENT_SWATCH_TOKENS.ivory },
];

describe('Accessible shared UI controls (P03-T003)', () => {
  it('supports Button variants, loading/disabled guards, keyboard activation and Radix Slot asChild', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onBlocked = vi.fn();

    render(
      <div>
        <Button variant="primary" onClick={onSave}>
          Save design
        </Button>
        <Button variant="destructive" loading loadingLabel="Deleting" onClick={onBlocked}>
          Delete
        </Button>
        <Button variant="secondary" disabled onClick={onBlocked}>
          Disabled action
        </Button>
        <Button asChild variant="ghost">
          <a href="#preview">Link button</a>
        </Button>
      </div>,
    );

    const saveBtn = screen.getByRole('button', { name: 'Save design' });
    saveBtn.focus();
    await user.keyboard('{Enter}');
    expect(onSave).toHaveBeenCalledTimes(1);

    const loadingBtn = screen.getByRole('button', { name: /Deleting/i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    await user.click(loadingBtn);
    expect(onBlocked).not.toHaveBeenCalled();

    const disabledBtn = screen.getByRole('button', { name: 'Disabled action' });
    expect(disabledBtn).toBeDisabled();

    const linkBtn = screen.getByRole('link', { name: 'Link button' });
    expect(linkBtn).toHaveAttribute('href', '#preview');
  });

  it('enforces accessible name and toggle state on IconButton', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    render(
      <IconButton aria-label="Toggle lighting" active={true} onClick={onToggle}>
        <span>*</span>
      </IconButton>,
    );

    const btn = screen.getByRole('button', { name: 'Toggle lighting' });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    await user.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('conveys color name and HEX without color alone in QuickColorPalette and validates HEX/RGB in ColorPicker', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();

    function ControlledPicker() {
      const [hex, setHex] = useState<string>(GARMENT_SWATCH_TOKENS.olive);
      return (
        <div data-theme="dark" className="dark">
          <QuickColorPalette
            swatches={SWATCHES}
            selectedHex={hex}
            onSelect={(next) => {
              setHex(next);
              onChangeSpy(next);
            }}
            ariaLabel="Quick garment swatches"
            targetLabel="Target: Body"
          />
          <ColorPicker
            value={hex}
            onChange={(next) => {
              setHex(next);
              onChangeSpy(next);
            }}
            swatches={SWATCHES}
            targetLabel="Target: Body"
            labels={{
              inputLabel: 'Cor HEX ou RGB',
              applyLabel: 'Aplicar',
              errors: {
                EMPTY: 'Campo vazio.',
                INVALID_FORMAT: 'Formato inválido.',
                OUT_OF_RANGE: 'Valor fora da faixa 0–255.',
              },
            }}
          />
        </div>
      );
    }

    render(<ControlledPicker />);

    // Color name and HEX value are visible in text and ARIA labels (never color alone)
    expect(screen.getAllByText('Olive').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('#586646').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Target: Body').length).toBe(2);

    const paletteGroup = screen.getByRole('group', { name: 'Quick garment swatches' });
    const navyBtn = within(paletteGroup).getByRole('button', { name: 'Navy (#1A2942)' });
    await user.click(navyBtn);
    expect(onChangeSpy).toHaveBeenLastCalledWith('#1A2942');
    expect(navyBtn).toHaveAttribute('aria-pressed', 'true');

    // Invalid input triggers accessible role="alert" and does NOT emit invalid color
    const input = screen.getByLabelText('Cor HEX ou RGB');
    await user.clear(input);
    await user.type(input, 'rgb(300, 10, 10)');
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Valor fora da faixa 0–255.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onChangeSpy).toHaveBeenCalledTimes(1);

    // Valid RGB input normalizes to uppercase HEX and clears error
    await user.clear(input);
    await user.type(input, 'rgb(21, 61, 50)');
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onChangeSpy).toHaveBeenLastCalledWith('#153D32');
    expect(screen.getByText('#153D32 · rgb(21, 61, 50)')).toBeInTheDocument();
  });

  it('opens and closes ModalDialog via Escape and ConfirmDialog via explicit confirmation', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <div>
        <ModalDialog
          trigger={<Button>Open modal</Button>}
          title="Export settings"
          description="Choose a format."
          closeLabel="Close export modal"
        >
          <p>Modal content body</p>
        </ModalDialog>

        <ConfirmDialog
          trigger={<Button variant="destructive">Delete design</Button>}
          title="Confirm deletion"
          description="This cannot be undone."
          cancelLabel="Cancel"
          confirmLabel="Confirm delete"
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Open modal' }));
    expect(screen.getByRole('dialog', { name: 'Export settings' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Export settings' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete design' }));
    const alertDialog = screen.getByRole('alertdialog', { name: 'Confirm deletion' });
    expect(alertDialog).toBeInTheDocument();
    await user.click(within(alertDialog).getByRole('button', { name: 'Confirm delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('navigates ActionDropdown via keyboard and triggers selected action while skipping disabled items', async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    const onDisabled = vi.fn();
    const onDelete = vi.fn();

    render(
      <ActionDropdown
        trigger={<Button variant="secondary">More actions</Button>}
        menuLabel="Design actions"
        items={[
          { id: 'duplicate', label: 'Duplicate', onSelect: onDuplicate },
          { id: 'disabled-item', label: 'Disabled', disabled: true, onSelect: onDisabled },
          { id: 'delete', label: 'Delete', tone: 'destructive', onSelect: onDelete },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'More actions' });
    trigger.focus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Duplicate' }));
    expect(onDuplicate).toHaveBeenCalledTimes(1);
    expect(onDisabled).not.toHaveBeenCalled();
  });

  it('wires TextField labels/errors, RangeSlider keyboard updates, and ToggleSwitch checked state', async () => {
    const user = userEvent.setup();

    function ControlledForm() {
      const [name, setName] = useState('');
      const [roughness, setRoughness] = useState(50);
      const [grid, setGrid] = useState(false);

      return (
        <div>
          <TextField
            label="Design name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            helperText="Visible in My Designs"
            errorText={name.trim() ? undefined : 'Name is required'}
          />
          <RangeSlider
            label="Roughness"
            value={roughness}
            min={0}
            max={100}
            step={10}
            onValueChange={setRoughness}
            formatValue={(v) => `${v}%`}
          />
          <ToggleSwitch
            label="Show grid"
            description="Overlay alignment guides"
            checked={grid}
            onCheckedChange={setGrid}
          />
        </div>
      );
    }

    render(<ControlledForm />);

    const textInput = screen.getByLabelText('Design name');
    expect(textInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Name is required');

    await user.type(textInput, 'Olive Tee');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(textInput).not.toHaveAttribute('aria-invalid');

    const slider = screen.getByRole('slider', { name: 'Roughness' });
    slider.focus();
    await user.keyboard('{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByText('60%')).toBeInTheDocument();

    const toggle = screen.getByRole('switch', { name: 'Show grid' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});
