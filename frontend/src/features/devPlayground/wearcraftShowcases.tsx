import type { PlaygroundEntry } from './playgroundRegistry.ts';
import {
  ExportConfigurationDemo,
  GalleryAndDialogsDemo,
  StaticGarmentPlaceholderDemo,
  ToolDockAndInspectorDemo,
  ViewportAndAssistantDemo,
} from './wearcraftDemoComponents.tsx';

export const WEARCRAFT_PLAYGROUND_ENTRIES: readonly PlaygroundEntry[] = [
  {
    id: 'wearcraft-dock-inspector',
    name: 'FloatingToolDock, ContextualInspector & MaterialControls',
    category: 'wearcraft',
    status: 'available',
    taskRef: 'P04-T002',
    componentSources: [
      {
        name: 'FloatingToolDock',
        sourcePath: 'frontend/src/components/shared/FloatingToolDock.tsx',
      },
      {
        name: 'ContextualInspector',
        sourcePath: 'frontend/src/components/shared/ContextualInspector.tsx',
      },
      {
        name: 'MaterialControls',
        sourcePath: 'frontend/src/components/shared/MaterialControls.tsx',
      },
    ],
    description: {
      en: 'Single-tool dock with keyboard navigation, active-tool-only inspector and MVP fabric/PBR controls.',
      'pt-BR':
        'Dock de ferramenta única com navegação por teclado, inspetor apenas da ferramenta ativa e controles de tecido/PBR do MVP.',
    },
    variants: [
      {
        id: 'dock-and-inspector',
        label: { en: 'Dock + inspector + materials', 'pt-BR': 'Dock + inspetor + materiais' },
        render: ({ locale }) => <ToolDockAndInspectorDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'wearcraft-viewport-assistant',
    name: 'GarmentViewportFrame & AIAssistantTrigger',
    category: 'wearcraft',
    status: 'available',
    taskRef: 'P04-T002',
    componentSources: [
      {
        name: 'GarmentViewportFrame',
        sourcePath: 'frontend/src/components/shared/GarmentViewportFrame.tsx',
      },
      {
        name: 'AIAssistantTrigger',
        sourcePath: 'frontend/src/components/shared/AIAssistantTrigger.tsx',
      },
    ],
    description: {
      en: 'Viewport wrapper with camera controls, loading/error/unsupported-WebGL states and the bottom AI trigger.',
      'pt-BR':
        'Wrapper de viewport com controles de câmera, estados de carregamento/erro/WebGL não suportado e o gatilho inferior de IA.',
    },
    variants: [
      {
        id: 'viewport-states',
        label: {
          en: 'Viewport states & AI trigger',
          'pt-BR': 'Estados do viewport e gatilho de IA',
        },
        render: ({ locale }) => <ViewportAndAssistantDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'wearcraft-static-garment-placeholder',
    name: 'StaticGarmentPlaceholder',
    category: 'wearcraft',
    status: 'available',
    taskRef: 'P04-T004',
    componentSources: [
      {
        name: 'StaticGarmentPlaceholder',
        sourcePath: 'frontend/src/components/shared/StaticGarmentPlaceholder.tsx',
      },
    ],
    description: {
      en: 'Temporary, noninteractive T-shirt silhouette inside the studio viewport frame for P05 shell composition.',
      'pt-BR':
        'Silhueta temporária e não interativa de camiseta no viewport do estúdio para a composição do shell na P05.',
    },
    variants: [
      {
        id: 'static-front-and-back',
        label: { en: 'Static front/back preview', 'pt-BR': 'Prévia estática de frente/costas' },
        render: ({ locale }) => <StaticGarmentPlaceholderDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'wearcraft-gallery-dialogs',
    name: 'SavedDesignCard & Design Dialogs',
    category: 'wearcraft',
    status: 'available',
    taskRef: 'P04-T002',
    componentSources: [
      { name: 'SavedDesignCard', sourcePath: 'frontend/src/components/shared/SavedDesignCard.tsx' },
      {
        name: 'RenameDesignDialog',
        sourcePath: 'frontend/src/components/shared/DesignDialogs.tsx',
      },
      {
        name: 'DeleteDesignDialog',
        sourcePath: 'frontend/src/components/shared/DesignDialogs.tsx',
      },
      {
        name: 'UnsavedChangesDialog',
        sourcePath: 'frontend/src/components/shared/DesignDialogs.tsx',
      },
    ],
    description: {
      en: 'Gallery card (ready/loading/error) with rename, delete and unsaved-changes confirmations.',
      'pt-BR':
        'Cartão de galeria (pronto/carregando/erro) com confirmações de renomear, excluir e alterações não salvas.',
    },
    variants: [
      {
        id: 'card-and-dialogs',
        label: { en: 'Card states & dialogs', 'pt-BR': 'Estados do cartão e diálogos' },
        render: ({ locale }) => <GalleryAndDialogsDemo locale={locale} />,
      },
    ],
  },
  {
    id: 'wearcraft-export',
    name: 'ExportConfiguration',
    category: 'wearcraft',
    status: 'available',
    taskRef: 'P04-T002',
    componentSources: [
      {
        name: 'ExportConfiguration',
        sourcePath: 'frontend/src/components/shared/ExportConfiguration.tsx',
      },
    ],
    description: {
      en: 'MVP export panel (PNG, JSON, ZIP) with unavailable-asset, progress, success and failure states.',
      'pt-BR':
        'Painel de exportação do MVP (PNG, JSON, ZIP) com estados de arquivo indisponível, progresso, sucesso e falha.',
    },
    variants: [
      {
        id: 'export-states',
        label: { en: 'Formats & export states', 'pt-BR': 'Formatos e estados de exportação' },
        render: ({ locale }) => <ExportConfigurationDemo locale={locale} />,
      },
    ],
  },
];
