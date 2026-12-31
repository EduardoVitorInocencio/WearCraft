import { useState } from 'react';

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
} from '../../components/ui/index.ts';
import { GARMENT_SWATCH_TOKENS } from '../../styles/tokens.ts';
import type { PlaygroundLocale } from './playgroundCopy.ts';

function getDemoSwatches(locale: PlaygroundLocale): readonly ColorSwatchOption[] {
  return [
    {
      id: 'olive',
      name: locale === 'pt-BR' ? 'Oliva' : 'Olive',
      hex: GARMENT_SWATCH_TOKENS.olive,
    },
    {
      id: 'navy',
      name: locale === 'pt-BR' ? 'Marinho' : 'Navy',
      hex: GARMENT_SWATCH_TOKENS.navy,
    },
    {
      id: 'ivory',
      name: locale === 'pt-BR' ? 'Marfim' : 'Ivory',
      hex: GARMENT_SWATCH_TOKENS.ivory,
    },
    {
      id: 'charcoal',
      name: locale === 'pt-BR' ? 'Carvão' : 'Charcoal',
      hex: GARMENT_SWATCH_TOKENS.charcoal,
    },
    {
      id: 'forest',
      name: locale === 'pt-BR' ? 'Floresta' : 'Forest',
      hex: GARMENT_SWATCH_TOKENS.forest,
    },
    {
      id: 'terracotta',
      name: locale === 'pt-BR' ? 'Terracota' : 'Terracotta',
      hex: GARMENT_SWATCH_TOKENS.terracotta,
    },
  ];
}

export function ButtonShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">{locale === 'pt-BR' ? 'Primário' : 'Primary'}</Button>
        <Button variant="secondary">{locale === 'pt-BR' ? 'Secundário' : 'Secondary'}</Button>
        <Button variant="destructive">{locale === 'pt-BR' ? 'Destrutivo' : 'Destructive'}</Button>
        <Button variant="ghost">{locale === 'pt-BR' ? 'Fantasma' : 'Ghost'}</Button>
        <Button variant="primary" disabled>
          {locale === 'pt-BR' ? 'Desabilitado' : 'Disabled'}
        </Button>
        <Button
          variant="primary"
          loading
          loadingLabel={locale === 'pt-BR' ? 'Salvando alterações' : 'Saving changes'}
        >
          {locale === 'pt-BR' ? 'Carregando' : 'Loading'}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary">
          {locale === 'pt-BR' ? 'Pequeno (sm)' : 'Small (sm)'}
        </Button>
        <Button size="md" variant="secondary">
          {locale === 'pt-BR' ? 'Médio (md)' : 'Medium (md)'}
        </Button>
        <Button size="lg" variant="secondary">
          {locale === 'pt-BR' ? 'Grande (lg)' : 'Large (lg)'}
        </Button>
      </div>
    </div>
  );
}

export function IconButtonShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [pinned, setPinned] = useState(true);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton
        variant="primary"
        aria-label={locale === 'pt-BR' ? 'Adicionar camada' : 'Add layer'}
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </IconButton>

      <IconButton
        variant="secondary"
        active={pinned}
        onClick={() => setPinned((prev) => !prev)}
        aria-label={locale === 'pt-BR' ? 'Alternar ferramenta ativa' : 'Toggle active tool'}
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="2" />
        </svg>
      </IconButton>

      <IconButton
        variant="destructive"
        shape="control"
        aria-label={locale === 'pt-BR' ? 'Remover item' : 'Remove item'}
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path
            d="M5 5l10 10M15 5 5 15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </IconButton>

      <IconButton
        variant="ghost"
        loading
        aria-label={locale === 'pt-BR' ? 'Processando ação' : 'Processing action'}
      >
        <span />
      </IconButton>

      <IconButton
        variant="secondary"
        disabled
        aria-label={locale === 'pt-BR' ? 'Ação indisponível' : 'Unavailable action'}
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-4">
          <path d="M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </IconButton>
    </div>
  );
}

export function ColorControlsShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const swatches = getDemoSwatches(locale);
  const [selectedHex, setSelectedHex] = useState<string>(GARMENT_SWATCH_TOKENS.olive);

  return (
    <div className="flex flex-col gap-5">
      <QuickColorPalette
        swatches={swatches}
        selectedHex={selectedHex}
        onSelect={(hex) => setSelectedHex(hex)}
        ariaLabel={locale === 'pt-BR' ? 'Paleta rápida de cores' : 'Quick color palette'}
        targetLabel={locale === 'pt-BR' ? 'Alvo: Corpo' : 'Target: Body'}
        customColorLabel={locale === 'pt-BR' ? 'Personalizada' : 'Custom'}
      />
      <ColorPicker
        value={selectedHex}
        onChange={setSelectedHex}
        swatches={swatches}
        targetLabel={locale === 'pt-BR' ? 'Alvo: Corpo' : 'Target: Body'}
        labels={
          locale === 'pt-BR'
            ? {
                paletteLabel: 'Amostras predefinidas',
                inputLabel: 'Cor HEX ou RGB',
                inputPlaceholder: '#153D32 ou rgb(21, 61, 50)',
                nativePickerLabel: 'Selecionar cor visualmente',
                applyLabel: 'Aplicar',
                customColorName: 'Cor personalizada',
                errors: {
                  EMPTY: 'Informe uma cor HEX (#RRGGBB) ou RGB (rgb(r, g, b)).',
                  INVALID_FORMAT: 'Use um HEX (#RGB / #RRGGBB) ou RGB (rgb(r, g, b)) válido.',
                  OUT_OF_RANGE: 'Os canais RGB devem ser inteiros entre 0 e 255.',
                },
              }
            : undefined
        }
      />
    </div>
  );
}

export function DialogsShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ModalDialog
        trigger={
          <Button variant="secondary">
            {locale === 'pt-BR' ? 'Abrir diálogo modal' : 'Open modal dialog'}
          </Button>
        }
        title={locale === 'pt-BR' ? 'Renomear item' : 'Rename item'}
        description={
          locale === 'pt-BR'
            ? 'Exemplo de diálogo acessível com foco gerenciado e fechamento via Escape.'
            : 'Accessible dialog example with focus management and Escape dismissal.'
        }
        closeLabel={locale === 'pt-BR' ? 'Fechar diálogo' : 'Close dialog'}
        footer={
          <Button variant="primary" onClick={() => setLastAction('modal-saved')}>
            {locale === 'pt-BR' ? 'Salvar' : 'Save'}
          </Button>
        }
      >
        <TextField
          label={locale === 'pt-BR' ? 'Nome' : 'Name'}
          defaultValue={locale === 'pt-BR' ? 'Camiseta Floresta' : 'Forest T-shirt'}
        />
      </ModalDialog>

      <ConfirmDialog
        trigger={
          <Button variant="destructive">
            {locale === 'pt-BR' ? 'Confirmar exclusão' : 'Confirm deletion'}
          </Button>
        }
        title={locale === 'pt-BR' ? 'Descartar alterações?' : 'Discard changes?'}
        description={
          locale === 'pt-BR'
            ? 'Esta ação requer confirmação explícita antes de continuar.'
            : 'This action requires explicit confirmation before proceeding.'
        }
        cancelLabel={locale === 'pt-BR' ? 'Cancelar' : 'Cancel'}
        confirmLabel={locale === 'pt-BR' ? 'Confirmar' : 'Confirm'}
        onCancel={() => setLastAction('cancelled')}
        onConfirm={() => setLastAction('confirmed')}
      />

      {lastAction ? (
        <span className="font-mono text-xs text-foreground-muted">
          {locale === 'pt-BR' ? 'Última ação' : 'Last action'}: {lastAction}
        </span>
      ) : null}
    </div>
  );
}

export function DropdownShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [selectedAction, setSelectedAction] = useState<string>('—');

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ActionDropdown
        trigger={
          <Button variant="secondary">
            {locale === 'pt-BR' ? 'Ações do item' : 'Item actions'}
          </Button>
        }
        menuLabel={locale === 'pt-BR' ? 'Ações disponíveis' : 'Available actions'}
        items={[
          {
            id: 'duplicate',
            label: locale === 'pt-BR' ? 'Duplicar' : 'Duplicate',
            onSelect: () => setSelectedAction('duplicate'),
          },
          {
            id: 'export',
            label: locale === 'pt-BR' ? 'Exportar (indisponível)' : 'Export (disabled)',
            disabled: true,
            onSelect: () => setSelectedAction('export'),
          },
          {
            id: 'delete',
            label: locale === 'pt-BR' ? 'Excluir' : 'Delete',
            tone: 'destructive',
            separatorBefore: true,
            onSelect: () => setSelectedAction('delete'),
          },
        ]}
      />
      <span className="font-mono text-xs text-foreground-muted">
        {locale === 'pt-BR' ? 'Selecionado' : 'Selected'}: {selectedAction}
      </span>
    </div>
  );
}

export function FormControlsShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [title, setTitle] = useState('WearCraft Studio');
  const [intensity, setIntensity] = useState(65);
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <TextField
        label={locale === 'pt-BR' ? 'Título do projeto' : 'Project title'}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        helperText={
          locale === 'pt-BR'
            ? 'Rótulo associado via Radix Label.'
            : 'Label associated via Radix Label.'
        }
        errorText={
          title.trim().length === 0
            ? locale === 'pt-BR'
              ? 'O título é obrigatório.'
              : 'Title is required.'
            : undefined
        }
      />

      <RangeSlider
        label={locale === 'pt-BR' ? 'Intensidade' : 'Intensity'}
        value={intensity}
        min={0}
        max={100}
        step={5}
        onValueChange={setIntensity}
        formatValue={(v) => `${v}%`}
      />

      <div className="md:col-span-2">
        <ToggleSwitch
          label={locale === 'pt-BR' ? 'Mostrar grade de referência' : 'Show reference grid'}
          description={
            locale === 'pt-BR'
              ? 'Controle acessível via Radix Switch com área de toque de 44px.'
              : 'Accessible Radix Switch control with 44px touch target.'
          }
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      </div>
    </div>
  );
}
