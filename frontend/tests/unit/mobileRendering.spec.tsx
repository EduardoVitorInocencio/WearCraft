import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  GarmentSceneFacade,
  resolveMobileRenderingProfile,
  resolveViewportTier,
  type CameraCommand,
} from '../../src/rendering/index.ts';

describe('P06-T007 mobile rendering profile and touch-safe viewport behavior', () => {
  const initialWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: initialWidth });
  });

  it('resolves bounded DPR, shadow map size, and touch config across mobile, tablet, and desktop tiers', () => {
    expect(resolveViewportTier(390)).toBe('mobile');
    expect(resolveViewportTier(768)).toBe('tablet');
    expect(resolveViewportTier(1440)).toBe('desktop');

    const mobile = resolveMobileRenderingProfile({ viewportWidth: 390, coarsePointer: true });
    expect(mobile.tier).toBe('mobile');
    expect(mobile.dprRange).toEqual([1, 1.5]);
    expect(mobile.shadowMapSize).toBe(512);
    expect(mobile.touchAction).toBe('none');
    expect(mobile.antialias).toBe(true);

    const lowMemMobile = resolveMobileRenderingProfile({
      viewportWidth: 390,
      coarsePointer: true,
      deviceMemoryGb: 2,
    });
    expect(lowMemMobile.dprRange).toEqual([1, 1.25]);
    expect(lowMemMobile.antialias).toBe(false);
    expect(lowMemMobile.shadowMapSize).toBe(512);

    const desktop = resolveMobileRenderingProfile({ viewportWidth: 1440 });
    expect(desktop.tier).toBe('desktop');
    expect(desktop.dprRange).toEqual([1, 2]);
    expect(desktop.shadowMapSize).toBe(1024);
    expect(desktop.powerPreference).toBe('high-performance');
  });

  it('adapts GarmentSceneFacade viewport tier on resize and preserves gesture-independent keyboard controls', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    const user = userEvent.setup();
    const commands: CameraCommand[] = [];
    const onCameraCommand = vi.fn((cmd: CameraCommand) => commands.push(cmd));

    const { container } = render(
      <GarmentSceneFacade
        onCameraCommand={onCameraCommand}
        checkWebGL={() => ({ supported: false, version: null, reason: 'No WebGL in jsdom' })}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-viewport-tier', 'mobile');
    expect(root.className).toContain('touch-none');

    root.focus();
    await user.keyboard('{ArrowLeft}20');
    expect(commands).toEqual([
      { type: 'rotate', direction: 'left' },
      { type: 'set-view', view: 'back' },
      { type: 'reset' },
    ]);

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1440 });
    window.dispatchEvent(new Event('resize'));
    await waitFor(() => expect(root).toHaveAttribute('data-viewport-tier', 'desktop'));
  });
});
