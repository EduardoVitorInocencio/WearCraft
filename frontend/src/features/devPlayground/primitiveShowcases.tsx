import type { PlaygroundEntry } from './playgroundRegistry.ts';
import {
  ButtonShowcaseDemo,
  ColorControlsShowcaseDemo,
  DialogsShowcaseDemo,
  DropdownShowcaseDemo,
  FormControlsShowcaseDemo,
  IconButtonShowcaseDemo,
} from './primitiveDemoComponents.tsx';

export const PRIMITIVE_PLAYGROUND_ENTRIES: readonly PlaygroundEntry[] = [
  {
    id: 'primitive-button',
    name: 'Button',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Accessible button control with primary, secondary, destructive, ghost, disabled, loading, and Radix Slot states.',
      'pt-BR':
        'Botão acessível com variantes primário, secundário, destrutivo, fantasma, desabilitado, carregamento e Radix Slot.',
    },
    variants: [
      {
        id: 'button-variants-and-sizes',
        label: {
          en: 'Variants, states & sizes',
          'pt-BR': 'Variantes, estados e tamanhos',
        },
        render: ({ locale }) => <ButtonShowcaseDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'primitive-icon-button',
    name: 'IconButton',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Icon-only button enforcing an accessible aria-label, 44px mobile touch area, active toggle, and loading state.',
      'pt-BR':
        'Botão de ícone com aria-label obrigatório, área de toque de 44px no mobile, estado ativo e carregamento.',
    },
    variants: [
      {
        id: 'icon-button-states',
        label: {
          en: 'Variants, active toggle & loading',
          'pt-BR': 'Variantes, alternância ativa e carregamento',
        },
        render: ({ locale }) => <IconButtonShowcaseDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'primitive-color-controls',
    name: 'QuickColorPalette & ColorPicker',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Theme-independent swatch selector and validated HEX/RGB color picker conveying color name and value without color alone.',
      'pt-BR':
        'Seletor de amostras independente do tema e ColorPicker com validação HEX/RGB comunicando nome e valor sem depender apenas da cor.',
    },
    variants: [
      {
        id: 'palette-and-picker',
        label: {
          en: 'Swatches, target badge & HEX/RGB validation',
          'pt-BR': 'Amostras, rótulo de alvo e validação HEX/RGB',
        },
        render: ({ locale }) => <ColorControlsShowcaseDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'primitive-dialogs',
    name: 'ModalDialog & ConfirmDialog',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Radix Dialog and AlertDialog primitives with managed focus, Escape dismissal, and explicit destructive confirmation.',
      'pt-BR':
        'Primitivos Radix Dialog e AlertDialog com foco gerenciado, fechamento via Escape e confirmação destrutiva explícita.',
    },
    variants: [
      {
        id: 'modal-and-confirm',
        label: {
          en: 'Modal form dialog & confirmation alert',
          'pt-BR': 'Diálogo modal e alerta de confirmação',
        },
        render: ({ locale }) => <DialogsShowcaseDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'primitive-dropdown',
    name: 'ActionDropdown',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Radix DropdownMenu action menu supporting keyboard navigation, separators, disabled items, and destructive actions.',
      'pt-BR':
        'Menu de ações Radix DropdownMenu com navegação por teclado, separadores, itens desabilitados e ações destrutivas.',
    },
    variants: [
      {
        id: 'action-dropdown-menu',
        label: {
          en: 'Keyboard-navigable action menu',
          'pt-BR': 'Menu de ações navegável por teclado',
        },
        render: ({ locale }) => <DropdownShowcaseDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'primitive-form-controls',
    name: 'Form Controls (TextField, RangeSlider, ToggleSwitch)',
    category: 'primitives',
    status: 'available',
    taskRef: 'P03-T003',
    description: {
      en: 'Radix-backed accessible input, range slider, and switch controls styled with WearCraft design tokens.',
      'pt-BR':
        'Controles acessíveis de campo de texto, slider de faixa e switch baseados em Radix e tokens do WearCraft.',
    },
    variants: [
      {
        id: 'text-slider-switch',
        label: {
          en: 'Labeled input, bounded slider & toggle switch',
          'pt-BR': 'Campo rotulado, slider com limites e switch',
        },
        render: ({ locale }) => <FormControlsShowcaseDemo locale={locale} />,
      },
    ],
  },
];
