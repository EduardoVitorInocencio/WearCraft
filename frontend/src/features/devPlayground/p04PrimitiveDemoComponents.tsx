import { useState } from 'react';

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
} from '../../components/ui/index.ts';
import type { PlaygroundLocale } from './playgroundCopy.ts';

export function PanelContainerShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [floatingOpen, setFloatingOpen] = useState(true);
  const [sheetState, setSheetState] = useState<PanelSheetState>('partial');

  function cycleSheetState(): void {
    setSheetState((prev) =>
      prev === 'collapsed' ? 'partial' : prev === 'partial' ? 'expanded' : 'collapsed',
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        {floatingOpen ? (
          <PanelContainer
            title={locale === 'pt-BR' ? 'Inspetor flutuante' : 'Floating inspector'}
            subtitle={
              locale === 'pt-BR' ? 'Largura padrão de 320px (w-80)' : 'Standard 320px width (w-80)'
            }
            headerBadge={<Badge tone="primary">{locale === 'pt-BR' ? 'Ativo' : 'Active'}</Badge>}
            closeLabel={locale === 'pt-BR' ? 'Fechar inspetor' : 'Close inspector'}
            onClose={() => setFloatingOpen(false)}
            footer={
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => setFloatingOpen(false)}>
                  {locale === 'pt-BR' ? 'Fechar' : 'Close'}
                </Button>
              </div>
            }
          >
            <p className="text-sm text-foreground-muted">
              {locale === 'pt-BR'
                ? 'Contêiner reutilizável para painéis contextuais e gavetas.'
                : 'Reusable container for contextual inspector panels and drawers.'}
            </p>
          </PanelContainer>
        ) : (
          <Button variant="secondary" onClick={() => setFloatingOpen(true)}>
            {locale === 'pt-BR' ? 'Reabrir painel flutuante' : 'Reopen floating panel'}
          </Button>
        )}
      </div>

      <PanelContainer
        presentation="sheet"
        sheetState={sheetState}
        onToggleSheetState={cycleSheetState}
        sheetToggleLabel={
          locale === 'pt-BR' ? 'Alternar altura da folha' : 'Toggle bottom sheet height'
        }
        title={locale === 'pt-BR' ? 'Folha móvel responsiva' : 'Responsive mobile sheet'}
        subtitle={`${locale === 'pt-BR' ? 'Estado' : 'State'}: ${sheetState}`}
      >
        <p className="text-sm text-foreground-muted">
          {locale === 'pt-BR'
            ? 'Clique na alça superior para alternar entre recolhido, parcial e expandido.'
            : 'Click the top handle to cycle between collapsed, partial, and expanded.'}
        </p>
      </PanelContainer>
    </div>
  );
}

export function SurfaceAndStatusShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <SurfaceCard tone="elevated" interactive>
          <p className="text-xs font-semibold text-foreground">elevated</p>
          <p className="mt-1 text-xs text-foreground-muted">
            {locale === 'pt-BR'
              ? 'Cartão elevado com sombra suave.'
              : 'Elevated card with soft shadow.'}
          </p>
        </SurfaceCard>
        <SurfaceCard tone="outlined">
          <p className="text-xs font-semibold text-foreground">outlined</p>
          <p className="mt-1 text-xs text-foreground-muted">
            {locale === 'pt-BR'
              ? 'Superfície plana com borda de token.'
              : 'Flat surface with token border.'}
          </p>
        </SurfaceCard>
        <SurfaceCard tone="inset">
          <p className="text-xs font-semibold text-foreground">inset</p>
          <p className="mt-1 text-xs text-foreground-muted">
            {locale === 'pt-BR' ? 'Contêiner interno de apoio.' : 'Inset supporting container.'}
          </p>
        </SurfaceCard>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone="neutral">{locale === 'pt-BR' ? 'Neutro' : 'Neutral'}</Badge>
        <Badge tone="primary">{locale === 'pt-BR' ? 'Primário' : 'Primary'}</Badge>
        <Badge tone="accent">{locale === 'pt-BR' ? 'Destaque IA' : 'AI Accent'}</Badge>
        <Badge tone="success">{locale === 'pt-BR' ? 'Salvo' : 'Saved'}</Badge>
        <Badge tone="warning">{locale === 'pt-BR' ? 'Não salvo' : 'Unsaved'}</Badge>
        <Badge tone="destructive">{locale === 'pt-BR' ? 'Erro' : 'Error'}</Badge>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <StatusBanner
          tone="loading"
          title={locale === 'pt-BR' ? 'Carregando prévia' : 'Loading preview'}
          description={
            locale === 'pt-BR'
              ? 'Aguarde enquanto os recursos são preparados.'
              : 'Please wait while assets load.'
          }
        />
        <StatusBanner
          tone="error"
          title={locale === 'pt-BR' ? 'Falha recuperável' : 'Recoverable error'}
          description={
            locale === 'pt-BR'
              ? 'Tente novamente sem perder o estado atual.'
              : 'Retry without losing committed state.'
          }
          action={
            <Button size="sm" variant="secondary">
              {locale === 'pt-BR' ? 'Tentar novamente' : 'Retry'}
            </Button>
          }
        />
      </div>
    </div>
  );
}

export function TabsAndSelectShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  const [selectedMode, setSelectedMode] = useState('basic');
  const [preset, setPreset] = useState('studio');

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SegmentedTabs
        value={selectedMode}
        onValueChange={setSelectedMode}
        ariaLabel={locale === 'pt-BR' ? 'Modo de edição' : 'Editing mode'}
        items={[
          {
            id: 'basic',
            label: locale === 'pt-BR' ? 'Básico' : 'Basic',
            content: (
              <SurfaceCard tone="inset" padding="sm">
                <p className="text-xs text-foreground-muted">
                  {locale === 'pt-BR'
                    ? 'Controles essenciais exibidos por padrão.'
                    : 'Essential controls shown by default.'}
                </p>
              </SurfaceCard>
            ),
          },
          {
            id: 'advanced',
            label: locale === 'pt-BR' ? 'Avançado' : 'Advanced',
            content: (
              <SurfaceCard tone="inset" padding="sm">
                <p className="text-xs text-foreground-muted">
                  {locale === 'pt-BR'
                    ? 'Ajustes finos exibidos sob demanda.'
                    : 'Fine-grained controls revealed on demand.'}
                </p>
              </SurfaceCard>
            ),
          },
        ]}
      />

      <SelectField
        label={locale === 'pt-BR' ? 'Predefinição de visualização' : 'View preset'}
        value={preset}
        onValueChange={setPreset}
        helperText={
          locale === 'pt-BR'
            ? 'Seleção acessível baseada em Radix Select.'
            : 'Accessible dropdown built on Radix Select.'
        }
        options={[
          { value: 'studio', label: locale === 'pt-BR' ? 'Estúdio neutro' : 'Neutral studio' },
          { value: 'warm', label: locale === 'pt-BR' ? 'Luz quente' : 'Warm daylight' },
          {
            value: 'unavailable',
            label: locale === 'pt-BR' ? 'Indisponível (desabilitado)' : 'Unavailable (disabled)',
            disabled: true,
          },
        ]}
      />
    </div>
  );
}

export function PopoverAndTooltipShowcaseDemo({ locale }: { readonly locale: PlaygroundLocale }) {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-4">
        <PopoverPanel
          trigger={
            <Button variant="secondary">
              {locale === 'pt-BR' ? 'Abrir popover' : 'Open popover'}
            </Button>
          }
          title={locale === 'pt-BR' ? 'Detalhes rápidos' : 'Quick details'}
          closeLabel={locale === 'pt-BR' ? 'Fechar popover' : 'Close popover'}
          showClose
        >
          <p className="text-xs text-foreground-muted">
            {locale === 'pt-BR'
              ? 'Popover ancorado com fechamento via Escape ou clique externo.'
              : 'Anchored popover supporting Escape and outside-click dismissal.'}
          </p>
        </PopoverPanel>

        <Tooltip
          content={locale === 'pt-BR' ? 'Redefinir visualização' : 'Reset viewport'}
          side="top"
        >
          <IconButton aria-label={locale === 'pt-BR' ? 'Redefinir visualização' : 'Reset viewport'}>
            <svg viewBox="0 0 20 20" fill="none" className="size-4">
              <path
                d="M4 10a6 6 0 1 0 1.8-4.3L4 7.5M4 4v3.5h3.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
