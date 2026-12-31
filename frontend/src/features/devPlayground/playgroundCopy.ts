/**
 * Development-only bilingual copy for the temporary `/dev/components` Component Playground.
 * Kept isolated under `features/devPlayground/` so production builds exclude it completely
 * and `src/i18n/locales/` stays clean until P03-T004.
 */

export type PlaygroundLocale = 'en' | 'pt-BR';

export interface PlaygroundCopy {
  readonly devBadge: string;
  readonly devWarning: string;
  readonly title: string;
  readonly subtitle: string;
  readonly backToApp: string;
  readonly previewModeLabel: string;
  readonly previewLight: string;
  readonly previewDark: string;
  readonly previewSplit: string;
  readonly localeLabel: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly categoryNavLabel: string;
  readonly categories: {
    readonly all: string;
    readonly foundations: string;
    readonly primitives: string;
    readonly wearcraft: string;
  };
  readonly statusAvailable: string;
  readonly statusPlanned: string;
  readonly componentSourcesLabel: string;
  readonly variantCount: (count: number) => string;
  readonly lightSurfaceHeading: string;
  readonly darkSurfaceHeading: string;
  readonly emptySearchTitle: string;
  readonly emptySearchDescription: string;
  readonly emptyCategoryTitle: string;
  readonly emptyCategoryDescription: string;
  readonly clearFilters: string;
  readonly variantErrorTitle: string;
  readonly variantErrorDescription: string;
  readonly swatchInvarianceNote: string;
}

export const PLAYGROUND_COPY: Readonly<Record<PlaygroundLocale, PlaygroundCopy>> = {
  en: {
    devBadge: 'Development Only',
    devWarning:
      'Temporary WearCraft Component Playground (/dev/components). Excluded from production builds and scheduled for removal before P09 validation.',
    title: 'WearCraft Component Playground',
    subtitle:
      'Visual verification registry for design tokens, shared UI primitives, and WearCraft domain components across Light/Dark themes and en / pt-BR locales.',
    backToApp: 'Back to App',
    previewModeLabel: 'Theme preview mode',
    previewLight: 'Light',
    previewDark: 'Dark',
    previewSplit: 'Compare Light & Dark',
    localeLabel: 'Interface locale',
    searchLabel: 'Filter registered components',
    searchPlaceholder: 'Search by component, token, or task ID...',
    categoryNavLabel: 'Component categories',
    categories: {
      all: 'All',
      foundations: 'Design Foundations',
      primitives: 'UI Primitives',
      wearcraft: 'WearCraft Components',
    },
    statusAvailable: 'Registered',
    statusPlanned: 'Upcoming',
    componentSourcesLabel: 'Registered component sources',
    variantCount: (count) => (count === 1 ? '1 variant' : `${count} variants`),
    lightSurfaceHeading: 'Light Theme',
    darkSurfaceHeading: 'Dark Theme',
    emptySearchTitle: 'No matching entries',
    emptySearchDescription: 'No registered component or foundation matched your current filter.',
    emptyCategoryTitle: 'No components registered in this category yet',
    emptyCategoryDescription:
      'Accessible shared UI controls are registered in P03-T003 and WearCraft domain components in P04-T002/P04-T003.',
    clearFilters: 'Clear filters',
    variantErrorTitle: 'Variant preview failed to render',
    variantErrorDescription:
      'This preview threw an error. Other playground entries remain unaffected.',
    swatchInvarianceNote:
      'Garment swatch tokens (--swatch-*) are theme-independent and must remain identical in Light and Dark modes.',
  },
  'pt-BR': {
    devBadge: 'Somente Desenvolvimento',
    devWarning:
      'Component Playground temporário do WearCraft (/dev/components). Excluído do build de produção e previsto para remoção antes da validação P09.',
    title: 'Component Playground do WearCraft',
    subtitle:
      'Registro visual para validar tokens de design, primitivos de UI compartilhados e componentes de domínio WearCraft nos temas Claro/Escuro e idiomas en / pt-BR.',
    backToApp: 'Voltar ao App',
    previewModeLabel: 'Modo de visualização de tema',
    previewLight: 'Claro',
    previewDark: 'Escuro',
    previewSplit: 'Comparar Claro e Escuro',
    localeLabel: 'Idioma da interface',
    searchLabel: 'Filtrar componentes registrados',
    searchPlaceholder: 'Buscar por componente, token ou tarefa...',
    categoryNavLabel: 'Categorias de componentes',
    categories: {
      all: 'Todos',
      foundations: 'Fundações de Design',
      primitives: 'Primitivos de UI',
      wearcraft: 'Componentes WearCraft',
    },
    statusAvailable: 'Registrado',
    statusPlanned: 'Próxima etapa',
    componentSourcesLabel: 'Arquivos dos componentes registrados',
    variantCount: (count) => (count === 1 ? '1 variante' : `${count} variantes`),
    lightSurfaceHeading: 'Tema Claro',
    darkSurfaceHeading: 'Tema Escuro',
    emptySearchTitle: 'Nenhum item encontrado',
    emptySearchDescription: 'Nenhum componente ou fundação registrada corresponde ao filtro atual.',
    emptyCategoryTitle: 'Nenhum componente registrado nesta categoria ainda',
    emptyCategoryDescription:
      'Controles de UI acessíveis serão registrados na P03-T003 e os componentes de domínio WearCraft nas P04-T002/P04-T003.',
    clearFilters: 'Limpar filtros',
    variantErrorTitle: 'Falha ao renderizar variante',
    variantErrorDescription:
      'Esta pré-visualização gerou um erro. Os demais itens do playground continuam isolados.',
    swatchInvarianceNote:
      'Tokens de cor da peça (--swatch-*) independem do tema da aplicação e permanecem idênticos nos modos Claro e Escuro.',
  },
};
