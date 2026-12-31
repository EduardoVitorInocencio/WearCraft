import { useState, type FormEvent } from 'react';

import { Button, ConfirmDialog, ModalDialog, TextField } from '../ui/index.ts';
import { DESIGN_NAME_MAX_LENGTH, validateDesignName } from './designName.ts';

export interface UnsavedChangesDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description: string;
  readonly keepEditingLabel: string;
  readonly discardLabel: string;
  readonly onKeepEditing: () => void;
  readonly onDiscard: () => void;
}

/**
 * Figma 26:15995 / 26:16005 / 26:16013 (352x208). Explicit confirmation before
 * leaving the studio with uncommitted edits. Keep editing is the safe default (cancel).
 */
export function UnsavedChangesDialog({
  open,
  onOpenChange,
  title,
  description,
  keepEditingLabel,
  discardLabel,
  onKeepEditing,
  onDiscard,
}: UnsavedChangesDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      cancelLabel={keepEditingLabel}
      confirmLabel={discardLabel}
      confirmVariant="destructive"
      onCancel={onKeepEditing}
      onConfirm={onDiscard}
    />
  );
}

export interface DeleteDesignDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly designName: string;
  readonly title: string;
  readonly description: string;
  readonly cancelLabel: string;
  readonly confirmLabel: string;
  readonly loading?: boolean;
  readonly onConfirm: () => void;
}

/** Deletion always requires explicit confirmation (UX_SPEC Save/My Designs). */
export function DeleteDesignDialog({
  open,
  onOpenChange,
  designName,
  title,
  description,
  cancelLabel,
  confirmLabel,
  loading = false,
  onConfirm,
}: DeleteDesignDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={`${description} (${designName})`}
      cancelLabel={cancelLabel}
      confirmLabel={confirmLabel}
      confirmVariant="destructive"
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}

export interface RenameDesignDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly initialName: string;
  readonly title: string;
  readonly description?: string;
  readonly fieldLabel: string;
  readonly submitLabel: string;
  readonly cancelLabel: string;
  readonly closeLabel: string;
  readonly emptyErrorText: string;
  readonly tooLongErrorText: string;
  readonly loading?: boolean;
  readonly onSubmit: (name: string) => void;
}

function RenameForm({
  initialName,
  fieldLabel,
  submitLabel,
  cancelLabel,
  emptyErrorText,
  tooLongErrorText,
  loading,
  onSubmit,
  onCancel,
}: Pick<
  RenameDesignDialogProps,
  | 'initialName'
  | 'fieldLabel'
  | 'submitLabel'
  | 'cancelLabel'
  | 'emptyErrorText'
  | 'tooLongErrorText'
  | 'loading'
  | 'onSubmit'
> & { readonly onCancel: () => void }) {
  const [name, setName] = useState(initialName);
  const [showError, setShowError] = useState(false);

  const error = validateDesignName(name);
  const errorText = showError
    ? error === 'empty'
      ? emptyErrorText
      : error === 'too-long'
        ? tooLongErrorText
        : undefined
    : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (error) {
      setShowError(true);
      return;
    }
    onSubmit(name.trim());
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        label={fieldLabel}
        value={name}
        maxLength={DESIGN_NAME_MAX_LENGTH + 20}
        errorText={errorText}
        onChange={(event) => setName(event.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant="primary" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

/** Figma 26:16021 Studio Rename Dialog (352x208): validated, non-empty design name. */
export function RenameDesignDialog({
  open,
  onOpenChange,
  initialName,
  title,
  description,
  fieldLabel,
  submitLabel,
  cancelLabel,
  closeLabel,
  emptyErrorText,
  tooLongErrorText,
  loading,
  onSubmit,
}: RenameDesignDialogProps) {
  return (
    <ModalDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      closeLabel={closeLabel}
    >
      <RenameForm
        key={initialName}
        initialName={initialName}
        fieldLabel={fieldLabel}
        submitLabel={submitLabel}
        cancelLabel={cancelLabel}
        emptyErrorText={emptyErrorText}
        tooLongErrorText={tooLongErrorText}
        loading={loading}
        onSubmit={onSubmit}
        onCancel={() => onOpenChange(false)}
      />
    </ModalDialog>
  );
}
