import { useState } from 'react';

import {
  AIAssistantTrigger,
  ContextualInspector,
  DeleteDesignDialog,
  ExportConfiguration,
  FloatingToolDock,
  GarmentViewportFrame,
  MaterialControls,
  RenameDesignDialog,
  SavedDesignCard,
  StaticGarmentPlaceholder,
  UnsavedChangesDialog,
  type ExportFormatId,
  type ExportStatus,
  type GarmentViewAngle,
  type GarmentViewportStatus,
  type GarmentViewportLabels,
  type PbrMaterialValues,
  type StudioToolId,
  type FabricMaterialId,
} from '../../components/shared/index.ts';
import { Button } from '../../components/ui/index.ts';
import type { PlaygroundLocale } from './playgroundCopy.ts';

type Props = { readonly locale: PlaygroundLocale };

function t(locale: PlaygroundLocale, en: string, pt: string): string {
  return locale === 'pt-BR' ? pt : en;
}

export function ToolDockAndInspectorDemo({ locale }: Props) {
  const [activeTool, setActiveTool] = useState<StudioToolId | null>('materials');
  const [fabric, setFabric] = useState<FabricMaterialId>('cotton');
  const [pbr, setPbr] = useState<PbrMaterialValues>({ roughness: 0.7, sheen: 0.2, normalScale: 1 });

  const toolLabels: Readonly<Record<StudioToolId, string>> = {
    select: t(locale, 'Select region', 'Selecionar região'),
    colors: t(locale, 'Colors', 'Cores'),
    materials: t(locale, 'Materials', 'Materiais'),
    prints: t(locale, 'Prints', 'Estampas'),
    patterns: t(locale, 'Patterns', 'Padrões'),
    lighting: t(locale, 'Lighting', 'Iluminação'),
    reset: t(locale, 'Reset', 'Redefinir'),
  };
  const ids: readonly StudioToolId[] = [
    'select',
    'colors',
    'materials',
    'prints',
    'patterns',
    'lighting',
    'reset',
  ];

  return (
    <div className="flex flex-wrap items-start gap-4">
      <FloatingToolDock
        ariaLabel={t(locale, 'Studio tools', 'Ferramentas do estúdio')}
        activeTool={activeTool}
        onSelectTool={(id) => setActiveTool(id === activeTool ? null : id)}
        tools={ids.map((id) => ({ id, label: toolLabels[id] }))}
      />
      <ContextualInspector
        activeTool={activeTool}
        title={activeTool ? toolLabels[activeTool] : ''}
        targetRegionLabel={t(locale, 'Body', 'Corpo')}
        closeLabel={t(locale, 'Close inspector', 'Fechar inspetor')}
        onClose={() => setActiveTool(null)}
      >
        {activeTool === 'materials' ? (
          <MaterialControls
            selectedFabricId={fabric}
            pbrValues={pbr}
            regionLabel={t(locale, 'Region: Body', 'Região: Corpo')}
            onSelectFabric={setFabric}
            onChangePbr={setPbr}
            onResetMaterial={() => {
              setFabric('cotton');
              setPbr({ roughness: 0.7, sheen: 0.2, normalScale: 1 });
            }}
            fabrics={[
              {
                id: 'cotton',
                name: t(locale, 'Cotton', 'Algodão'),
                summary: t(locale, 'Soft matte', 'Fosco macio'),
              },
              {
                id: 'ribbed',
                name: t(locale, 'Ribbed', 'Canelado'),
                summary: t(locale, 'Stretch knit', 'Malha elástica'),
              },
              {
                id: 'pique',
                name: t(locale, 'Piqué', 'Piquê'),
                summary: t(locale, 'Textured weave', 'Trama texturizada'),
              },
            ]}
            labels={{
              modeAriaLabel: t(locale, 'Material detail level', 'Nível de detalhe do material'),
              basicTabLabel: t(locale, 'Basic', 'Básico'),
              advancedTabLabel: t(locale, 'Advanced', 'Avançado'),
              fabricGroupLabel: t(locale, 'Fabric material', 'Tecido'),
              roughnessLabel: t(locale, 'Roughness', 'Rugosidade'),
              sheenLabel: t(locale, 'Sheen', 'Brilho de tecido'),
              normalScaleLabel: t(locale, 'Weave depth', 'Profundidade da trama'),
              resetMaterialLabel: t(locale, 'Reset material', 'Redefinir material'),
              regionUnavailableTitle: t(
                locale,
                'Region unavailable on this model',
                'Região indisponível neste modelo',
              ),
              regionUnavailableDescription: t(
                locale,
                'Choose another supported region.',
                'Escolha outra região compatível.',
              ),
              validationErrorTitle: t(
                locale,
                'Material value out of bounds',
                'Valor do material fora dos limites',
              ),
            }}
          />
        ) : (
          <p className="text-sm text-foreground-muted">
            {t(
              locale,
              'Settings for this tool appear here.',
              'As configurações desta ferramenta aparecem aqui.',
            )}
          </p>
        )}
      </ContextualInspector>
    </div>
  );
}

function viewportLabels(locale: PlaygroundLocale): GarmentViewportLabels {
  return {
    viewportLabel: t(locale, 'Garment viewport', 'Viewport da peça'),
    angleAriaLabel: t(locale, 'Garment view angle', 'Ângulo de visualização'),
    frontLabel: t(locale, 'Front', 'Frente'),
    backLabel: t(locale, 'Back', 'Costas'),
    resetLabel: t(locale, 'Reset view', 'Redefinir vista'),
    rotateLeftLabel: t(locale, 'Rotate left', 'Girar à esquerda'),
    rotateRightLabel: t(locale, 'Rotate right', 'Girar à direita'),
    zoomInLabel: t(locale, 'Zoom in', 'Aproximar'),
    zoomOutLabel: t(locale, 'Zoom out', 'Afastar'),
    loadingTitle: t(locale, 'Loading garment', 'Carregando peça'),
    errorTitle: t(locale, 'Garment could not be displayed', 'Não foi possível exibir a peça'),
    errorDescription: t(
      locale,
      'Your design data is unchanged.',
      'Os dados do design não foram alterados.',
    ),
    retryLabel: t(locale, 'Try again', 'Tentar novamente'),
    unsupportedTitle: t(locale, 'WebGL is not supported', 'WebGL não é suportado'),
    unsupportedDescription: t(
      locale,
      'Try another browser or device.',
      'Tente outro navegador ou dispositivo.',
    ),
  };
}

function StaticTshirt({ locale, angle }: Props & { readonly angle: GarmentViewAngle }) {
  return (
    <StaticGarmentPlaceholder
      angle={angle}
      garmentLabel={t(
        locale,
        `Static T-shirt, ${angle} view`,
        `Camiseta estática, vista ${angle === 'front' ? 'frontal' : 'traseira'}`,
      )}
      temporaryLabel={t(locale, 'Static preview', 'Prévia estática')}
      replacementLabel={t(
        locale,
        'Temporary illustration; 3D viewport replaces it in P06.',
        'Ilustração temporária; o viewport 3D a substitui na P06.',
      )}
    />
  );
}

export function StaticGarmentPlaceholderDemo({ locale }: Props) {
  const [angle, setAngle] = useState<GarmentViewAngle>('front');

  return (
    <GarmentViewportFrame
      angle={angle}
      onAngleChange={setAngle}
      onResetView={() => setAngle('front')}
      labels={viewportLabels(locale)}
    >
      <StaticTshirt locale={locale} angle={angle} />
    </GarmentViewportFrame>
  );
}

export function ViewportAndAssistantDemo({ locale }: Props) {
  const [angle, setAngle] = useState<GarmentViewAngle>('front');
  const [status, setStatus] = useState<GarmentViewportStatus>('ready');
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(['ready', 'loading', 'error', 'unsupported-webgl'] as const).map((next) => (
          <Button
            key={next}
            size="sm"
            variant={status === next ? 'primary' : 'secondary'}
            onClick={() => setStatus(next)}
          >
            {next}
          </Button>
        ))}
      </div>
      <GarmentViewportFrame
        status={status}
        angle={angle}
        onAngleChange={setAngle}
        onRetry={() => setStatus('ready')}
        labels={viewportLabels(locale)}
      >
        <StaticTshirt locale={locale} angle={angle} />
      </GarmentViewportFrame>
      <AIAssistantTrigger
        label={t(locale, 'AI Assistant', 'Assistente de IA')}
        open={assistantOpen}
        pendingProposalLabel={t(locale, 'Proposal pending', 'Proposta pendente')}
        onToggle={() => setAssistantOpen((prev) => !prev)}
      />
    </div>
  );
}

export function GalleryAndDialogsDemo({ locale }: Props) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [unsavedOpen, setUnsavedOpen] = useState(false);
  const [lastAction, setLastAction] = useState('—');

  const design = {
    id: 'design-1',
    name: t(locale, 'Forest T-shirt', 'Camiseta Floresta'),
    updatedLabel: t(locale, 'Updated today', 'Atualizado hoje'),
    garmentLabel: t(locale, 'T-shirt', 'Camiseta'),
  };
  const act = (name: string) => () => setLastAction(name);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
        <SavedDesignCard
          design={design}
          onEdit={act('edit')}
          onRename={() => setRenameOpen(true)}
          onDuplicate={act('duplicate')}
          onExport={act('export')}
          onDelete={() => setDeleteOpen(true)}
          labels={{
            editLabel: t(locale, 'Edit', 'Editar'),
            menuTriggerLabel: t(locale, 'Design actions', 'Ações do design'),
            menuLabel: t(locale, 'Design actions', 'Ações do design'),
            renameLabel: t(locale, 'Rename', 'Renomear'),
            duplicateLabel: t(locale, 'Duplicate', 'Duplicar'),
            exportLabel: t(locale, 'Export', 'Exportar'),
            deleteLabel: t(locale, 'Delete', 'Excluir'),
            thumbnailFallbackLabel: t(locale, 'No preview available', 'Sem prévia disponível'),
            loadingTitle: t(locale, 'Loading design', 'Carregando design'),
            errorTitle: t(
              locale,
              'Design could not be loaded',
              'Não foi possível carregar o design',
            ),
            errorDescription: t(
              locale,
              'Try again. Your saved design is unchanged.',
              'Tente novamente. O design salvo não foi alterado.',
            ),
            retryLabel: t(locale, 'Try again', 'Tentar novamente'),
          }}
        />
        <SavedDesignCard
          {...cardStateProps(design)}
          state="loading"
          labels={{ loadingTitle: t(locale, 'Loading design', 'Carregando design') }}
        />
        <SavedDesignCard
          {...cardStateProps(design)}
          state="error"
          onRetry={act('retry')}
          labels={{
            errorTitle: t(
              locale,
              'Design could not be loaded',
              'Não foi possível carregar o design',
            ),
            errorDescription: t(
              locale,
              'Try again. Your saved design is unchanged.',
              'Tente novamente. O design salvo não foi alterado.',
            ),
            retryLabel: t(locale, 'Try again', 'Tentar novamente'),
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setUnsavedOpen(true)}>
          {t(locale, 'Leave studio', 'Sair do estúdio')}
        </Button>
        <span className="font-mono text-xs text-foreground-muted">{lastAction}</span>
      </div>

      <RenameDesignDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        initialName={design.name}
        title={t(locale, 'Rename design', 'Renomear design')}
        fieldLabel={t(locale, 'Design name', 'Nome do design')}
        submitLabel={t(locale, 'Save name', 'Salvar nome')}
        cancelLabel={t(locale, 'Cancel', 'Cancelar')}
        closeLabel={t(locale, 'Close dialog', 'Fechar diálogo')}
        emptyErrorText={t(locale, 'Name is required.', 'O nome é obrigatório.')}
        tooLongErrorText={t(locale, 'Name is too long.', 'O nome é muito longo.')}
        onSubmit={(name) => {
          setLastAction(`rename:${name}`);
          setRenameOpen(false);
        }}
      />
      <DeleteDesignDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        designName={design.name}
        title={t(locale, 'Delete design?', 'Excluir design?')}
        description={t(locale, 'This cannot be undone.', 'Esta ação não pode ser desfeita.')}
        cancelLabel={t(locale, 'Cancel', 'Cancelar')}
        confirmLabel={t(locale, 'Delete', 'Excluir')}
        onConfirm={() => setLastAction('deleted')}
      />
      <UnsavedChangesDialog
        open={unsavedOpen}
        onOpenChange={setUnsavedOpen}
        title={t(locale, 'Unsaved changes', 'Alterações não salvas')}
        description={t(locale, 'Leaving will discard your edits.', 'Sair descartará suas edições.')}
        keepEditingLabel={t(locale, 'Keep editing', 'Continuar editando')}
        discardLabel={t(locale, 'Discard', 'Descartar')}
        onKeepEditing={() => setLastAction('keep-editing')}
        onDiscard={() => setLastAction('discarded')}
      />
    </div>
  );
}

function cardStateProps(design: {
  id: string;
  name: string;
  updatedLabel: string;
  garmentLabel: string;
}) {
  return {
    design,
    onEdit: () => undefined,
    onRename: () => undefined,
    onDuplicate: () => undefined,
    onExport: () => undefined,
    onDelete: () => undefined,
  };
}

export function ExportConfigurationDemo({ locale }: Props) {
  const [format, setFormat] = useState<ExportFormatId>('png');
  const [status, setStatus] = useState<ExportStatus>('idle');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(['idle', 'progress', 'success', 'error'] as const).map((next) => (
          <Button
            key={next}
            size="sm"
            variant={status === next ? 'primary' : 'secondary'}
            onClick={() => setStatus(next)}
          >
            {next}
          </Button>
        ))}
      </div>
      <ExportConfiguration
        selectedFormat={format}
        onSelectFormat={setFormat}
        angle="front"
        angleDisplay={t(locale, 'Front', 'Frente')}
        materialSummary={t(locale, 'Body: Cotton', 'Corpo: Algodão')}
        status={status}
        progressPercent={60}
        missingAssetNames={format === 'zip' ? ['print-logo.png'] : []}
        onExport={() => setStatus('progress')}
        formats={[
          { id: 'png', name: 'PNG', description: t(locale, 'Preview image', 'Imagem de prévia') },
          {
            id: 'json',
            name: 'JSON',
            description: t(
              locale,
              'Versioned design configuration',
              'Configuração versionada do design',
            ),
          },
          {
            id: 'zip',
            name: 'ZIP',
            description: t(
              locale,
              'Manifest, configuration and assets',
              'Manifesto, configuração e arquivos',
            ),
          },
        ]}
        labels={{
          formatGroupLabel: t(locale, 'Export format', 'Formato de exportação'),
          angleLabel: t(locale, 'View angle', 'Ângulo da vista'),
          materialSummaryLabel: t(locale, 'Material summary', 'Resumo de materiais'),
          exportLabel: t(locale, 'Export', 'Exportar'),
          progressTitle: t(locale, 'Preparing export', 'Preparando exportação'),
          successTitle: t(locale, 'Export ready', 'Exportação pronta'),
          errorTitle: t(locale, 'Export failed', 'Falha na exportação'),
          errorDescription: t(locale, 'Your design is unchanged.', 'Seu design não foi alterado.'),
          retryLabel: t(locale, 'Try again', 'Tentar novamente'),
          unavailableTitle: t(
            locale,
            'Some assets are unavailable',
            'Alguns arquivos estão indisponíveis',
          ),
        }}
      />
    </div>
  );
}
