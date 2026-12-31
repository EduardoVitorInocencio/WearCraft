import {
  GARMENT_SWATCH_TOKENS,
  LAYOUT_SIZING_PX,
  RADIUS_SCALE_PX,
  SEMANTIC_COLORS,
  SPACING_SCALE_PX,
  TYPOGRAPHY_TOKENS,
} from '../../styles/tokens.ts';
import { PLAYGROUND_COPY } from './playgroundCopy.ts';
import type { PlaygroundEntry } from './playgroundRegistry.ts';

const SEMANTIC_SURFACE_TOKENS = [
  {
    name: 'background',
    bgClass: 'bg-background',
    textClass: 'text-foreground',
    cssVar: '--background',
  },
  { name: 'surface', bgClass: 'bg-surface', textClass: 'text-foreground', cssVar: '--surface' },
  {
    name: 'surface-elevated',
    bgClass: 'bg-surface-elevated',
    textClass: 'text-foreground',
    cssVar: '--surface-elevated',
  },
  {
    name: 'surface-container',
    bgClass: 'bg-surface-container',
    textClass: 'text-foreground',
    cssVar: '--surface-container',
  },
  {
    name: 'secondary',
    bgClass: 'bg-secondary',
    textClass: 'text-foreground',
    cssVar: '--secondary',
  },
  { name: 'primary', bgClass: 'bg-primary', textClass: 'text-on-primary', cssVar: '--primary' },
  {
    name: 'destructive',
    bgClass: 'bg-destructive',
    textClass: 'text-on-destructive',
    cssVar: '--destructive',
  },
  {
    name: 'ai-accent',
    bgClass: 'bg-surface',
    textClass: 'text-ai-accent',
    cssVar: '--ai-accent',
  },
  { name: 'success', bgClass: 'bg-surface', textClass: 'text-success', cssVar: '--success' },
  { name: 'warning', bgClass: 'bg-surface', textClass: 'text-warning', cssVar: '--warning' },
] as const;

const GARMENT_SWATCH_LIST = [
  { key: 'olive', swatchClass: 'bg-swatch-olive', label: { en: 'Olive', 'pt-BR': 'Oliva' } },
  { key: 'navy', swatchClass: 'bg-swatch-navy', label: { en: 'Navy', 'pt-BR': 'Marinho' } },
  { key: 'ivory', swatchClass: 'bg-swatch-ivory', label: { en: 'Ivory', 'pt-BR': 'Marfim' } },
  {
    key: 'charcoal',
    swatchClass: 'bg-swatch-charcoal',
    label: { en: 'Charcoal', 'pt-BR': 'Carvão' },
  },
  { key: 'forest', swatchClass: 'bg-swatch-forest', label: { en: 'Forest', 'pt-BR': 'Floresta' } },
  {
    key: 'terracotta',
    swatchClass: 'bg-swatch-terracotta',
    label: { en: 'Terracotta', 'pt-BR': 'Terracota' },
  },
] as const;

export const FOUNDATION_PLAYGROUND_ENTRIES: readonly PlaygroundEntry[] = [
  {
    id: 'foundation-semantic-colors',
    name: 'Semantic Color Tokens',
    category: 'foundations',
    status: 'available',
    taskRef: 'P03-T001',
    description: {
      en: 'Audited Figma semantic surface, action, text, and feedback tokens mapped via Tailwind CSS v4 custom properties.',
      'pt-BR':
        'Tokens semânticos de superfície, ação, texto e feedback auditados no Figma e mapeados via variáveis CSS do Tailwind v4.',
    },
    variants: [
      {
        id: 'semantic-surfaces',
        label: {
          en: 'Surfaces, actions & feedback',
          'pt-BR': 'Superfícies, ações e feedback',
        },
        render: ({ theme }) => {
          const palette = SEMANTIC_COLORS[theme];
          return (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SEMANTIC_SURFACE_TOKENS.map((item) => {
                const camelKey = item.name.replace(/-([a-z])/g, (_, letter: string) =>
                  letter.toUpperCase(),
                ) as keyof typeof palette;
                return (
                  <div
                    key={item.name}
                    className={`rounded-card border border-border p-3 shadow-sm ${item.bgClass} ${item.textClass}`}
                  >
                    <p className="text-xs font-semibold">{item.name}</p>
                    <p className="mt-1 font-mono text-xs opacity-90">{palette[camelKey]}</p>
                    <p className="font-mono text-[11px] opacity-75">{item.cssVar}</p>
                  </div>
                );
              })}
            </div>
          );
        },
      },
    ],
  },
  {
    id: 'foundation-garment-swatches',
    name: 'Garment Swatch Tokens (Theme-Invariant)',
    category: 'foundations',
    status: 'available',
    taskRef: 'P03-T001',
    description: {
      en: 'Theme-independent apparel swatches. Switching the studio between Light and Dark never changes garment color hex values.',
      'pt-BR':
        'Amostras de cor da peça independentes do tema. Alternar o estúdio entre Claro e Escuro nunca altera os valores HEX das peças.',
    },
    variants: [
      {
        id: 'garment-swatches',
        label: {
          en: 'Approved garment swatches',
          'pt-BR': 'Amostras aprovadas da peça',
        },
        render: ({ locale }) => (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-foreground-muted">
              {PLAYGROUND_COPY[locale].swatchInvarianceNote}
            </p>
            <div className="flex flex-wrap gap-3">
              {GARMENT_SWATCH_LIST.map((swatch) => (
                <div
                  key={swatch.key}
                  className="flex items-center gap-2 rounded-card border border-border bg-surface px-3 py-2 shadow-sm"
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block size-swatch rounded-full border border-border ${swatch.swatchClass}`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-foreground">{swatch.label[locale]}</p>
                    <p className="font-mono text-xs text-foreground-muted">
                      {GARMENT_SWATCH_TOKENS[swatch.key]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: 'foundation-typography',
    name: 'Typography & Editorial Scale',
    category: 'foundations',
    status: 'available',
    taskRef: 'P03-T001',
    description: {
      en: 'Audited font families (Mulish, Instrument Sans, Spline Sans Mono) and editorial roles.',
      'pt-BR':
        'Famílias tipográficas auditadas (Mulish, Instrument Sans, Spline Sans Mono) e estilos editoriais.',
    },
    variants: [
      {
        id: 'type-families',
        label: {
          en: 'Display, UI body & technical mono',
          'pt-BR': 'Display, corpo de UI e mono técnico',
        },
        render: ({ locale }) => (
          <div className="flex flex-col gap-3">
            <div className="rounded-card border border-border bg-surface p-4">
              <p className="font-mono text-xs text-foreground-muted">
                font-display · {TYPOGRAPHY_TOKENS.fontFamily.display} · 700
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-foreground">
                {locale === 'pt-BR'
                  ? 'WearCraft · Imagine. Crie. Vista.'
                  : 'WearCraft · Imagine. Design. Wear.'}
              </p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4">
              <p className="font-mono text-xs text-foreground-muted">
                font-sans · {TYPOGRAPHY_TOKENS.fontFamily.sans} · 400 / 600
              </p>
              <p className="mt-1 font-sans text-sm text-foreground">
                {locale === 'pt-BR'
                  ? 'Personalize cores por região, tecidos PBR, estampas e padrões em tempo real.'
                  : 'Customize garment region colors, PBR fabrics, localized prints, and patterns in real time.'}
              </p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4">
              <p className="font-mono text-xs text-foreground-muted">
                font-mono · {TYPOGRAPHY_TOKENS.fontFamily.mono} · 500
              </p>
              <p className="mt-1 font-mono text-xs font-medium text-primary">
                #153D32 · roughness: 0.72 · scale: 1.00 · region: body
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: 'foundation-spacing-radii',
    name: 'Spacing, Sizing & Radii',
    category: 'foundations',
    status: 'available',
    taskRef: 'P03-T001',
    description: {
      en: 'Audited spacing ramp (0–96px), accessible touch/control dimensions, and border radii.',
      'pt-BR':
        'Escala de espaçamento auditada (0–96px), dimensões de toque/controle acessíveis e raios de borda.',
    },
    variants: [
      {
        id: 'spacing-and-radii',
        label: {
          en: 'Touch target, radii & spacing ramp',
          'pt-BR': 'Alvo de toque, raios e espaçamento',
        },
        render: ({ locale }) => (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-touch-target items-center rounded-control border border-border bg-surface px-3 text-xs font-medium text-foreground">
                {locale === 'pt-BR' ? 'Alvo tátil' : 'Touch target'}: {LAYOUT_SIZING_PX.touchTarget}
                px
              </div>
              <div className="flex h-control items-center rounded-control border border-border bg-surface px-3 text-xs font-medium text-foreground">
                {locale === 'pt-BR' ? 'Controle desktop' : 'Desktop control'}:{' '}
                {LAYOUT_SIZING_PX.control}px
              </div>
              <div className="flex items-center gap-2 rounded-card border border-border bg-surface px-3 py-2 text-xs text-foreground">
                <span>card ({RADIUS_SCALE_PX.lg}px)</span>
              </div>
              <div className="flex items-center gap-2 rounded-sheet border border-border bg-surface px-3 py-2 text-xs text-foreground">
                <span>sheet ({RADIUS_SCALE_PX['2xl']}px)</span>
              </div>
              <div className="flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-2 text-xs text-foreground">
                <span>pill (full)</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs text-foreground-muted">
              {SPACING_SCALE_PX.map((px) => (
                <span
                  key={px}
                  className="rounded-sm border border-border bg-surface-container px-2 py-1"
                >
                  {px}px
                </span>
              ))}
            </div>
          </div>
        ),
      },
    ],
  },
];
