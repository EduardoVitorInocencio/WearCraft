import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ContextualInspector,
  FloatingToolDock,
  GarmentViewportFrame,
  StaticGarmentPlaceholder,
  type GarmentViewAngle,
  type StudioPanelId,
} from '../shared/index.ts';
import { Button } from '../ui/index.ts';
import { isDockPanel, SHELL_DOCK_TOOLS } from './studioPanelNavigation.ts';

const MOBILE_BREAKPOINT = 768;

export interface StudioShellProps {
  readonly onBackToDesigns: () => void;
}

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT;
}

export function StudioShell({ onBackToDesigns }: StudioShellProps) {
  const { t } = useTranslation('studio');
  const [angle, setAngle] = useState<GarmentViewAngle>('front');
  const [activePanel, setActivePanel] = useState<StudioPanelId | null>(null);
  const [isMobile, setIsMobile] = useState(isMobileViewport);
  const dockRef = useRef<HTMLDivElement>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const closeInspector = useCallback(() => {
    setActivePanel(null);
    (lastTriggerRef.current ?? dockRef.current?.querySelector('button'))?.focus();
  }, []);

  function selectPanel(id: StudioPanelId): void {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    if (activePanel === id) {
      closeInspector();
    } else {
      setActivePanel(id);
    }
  }

  useEffect(() => {
    const handleResize = () => setIsMobile(isMobileViewport());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!activePanel) return;
    inspectorRef.current?.querySelector('button')?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeInspector();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [activePanel, closeInspector]);

  return (
    <main className="min-h-screen bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-foreground md:px-studio-edge md:py-studio-edge">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1440px] flex-col gap-4 md:min-h-[calc(100vh-3rem)]">
        <header className="flex min-h-touch-target flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated px-2 py-1 shadow-sm md:px-4">
          <button
            type="button"
            aria-label={t('shell.myDesigns')}
            onClick={onBackToDesigns}
            className="inline-flex min-h-touch-target items-center rounded-control px-2 font-display text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true">←</span>
            <span aria-hidden="true" className="ml-1 hidden sm:inline">
              {t('shell.myDesigns')}
            </span>
          </button>
          <h1 className="truncate font-display text-base font-bold text-primary md:text-lg">
            {t('shell.title')}
          </h1>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={activePanel === 'save-export'}
              onClick={() => selectPanel('save-export')}
            >
              {t('shell.panels.save-export.title')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={activePanel === 'preferences'}
              onClick={() => selectPanel('preferences')}
            >
              {t('shell.panels.preferences.title')}
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-foreground-muted">{t('shell.previewStatus')}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={activePanel === 'camera'}
              onClick={() => selectPanel('camera')}
            >
              {t('shell.panels.camera.title')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              aria-pressed={activePanel === 'assistant'}
              onClick={() => selectPanel('assistant')}
            >
              {t('shell.panels.assistant.title')}
            </Button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col gap-3 md:flex-row md:items-stretch">
          <div
            ref={dockRef}
            className="relative z-30 order-2 flex w-full min-w-0 justify-center md:order-1 md:w-auto md:items-center"
          >
            <FloatingToolDock
              tools={SHELL_DOCK_TOOLS.map((id) => ({ id, label: t(`shell.panels.${id}.title`) }))}
              activeTool={isDockPanel(activePanel) ? activePanel : null}
              onSelectTool={selectPanel}
              orientation={isMobile ? 'horizontal' : 'vertical'}
              ariaLabel={t('shell.toolDock')}
              className="max-w-full"
            />
          </div>

          <GarmentViewportFrame
            angle={angle}
            onAngleChange={setAngle}
            onResetView={() => setAngle('front')}
            labels={{
              viewportLabel: t('shell.viewport'),
              angleAriaLabel: t('shell.angle'),
              frontLabel: t('shell.front'),
              backLabel: t('shell.back'),
              resetLabel: t('shell.resetView'),
              rotateLeftLabel: t('shell.rotateLeft'),
              rotateRightLabel: t('shell.rotateRight'),
              zoomInLabel: t('shell.zoomIn'),
              zoomOutLabel: t('shell.zoomOut'),
            }}
            className="order-1 min-h-[420px] flex-1 md:order-2"
          >
            <StaticGarmentPlaceholder
              angle={angle}
              garmentLabel={t('shell.garmentLabel', { angle: t(`shell.${angle}`) })}
              temporaryLabel={t('shell.temporary')}
              replacementLabel={t('shell.replacement')}
            />
          </GarmentViewportFrame>

          {activePanel && isMobile ? (
            <button
              type="button"
              aria-label={t('shell.dismissInspector')}
              className="fixed inset-0 z-10 bg-foreground/30"
              onClick={closeInspector}
            />
          ) : null}
          {activePanel ? (
            <div
              ref={inspectorRef}
              className={
                isMobile
                  ? 'fixed inset-x-0 bottom-0 z-20 px-4 pb-[env(safe-area-inset-bottom)]'
                  : 'order-3 flex items-start'
              }
            >
              <ContextualInspector
                activeTool={activePanel}
                title={t(`shell.panels.${activePanel}.title`)}
                presentation={isMobile ? 'sheet' : 'floating'}
                onClose={closeInspector}
                closeLabel={t('shell.closeInspector')}
                className={isMobile ? 'max-w-none' : undefined}
              >
                <p className="text-sm text-foreground-muted">
                  {t(`shell.panels.${activePanel}.summary`)}
                </p>
              </ContextualInspector>
            </div>
          ) : null}
        </div>

        <footer className="flex justify-center md:hidden">
          <Button variant="ghost" size="sm" onClick={onBackToDesigns}>
            {t('shell.myDesigns')}
          </Button>
        </footer>
      </div>
    </main>
  );
}
