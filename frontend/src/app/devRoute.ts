/**
 * Development-only routing helpers for the temporary `/dev/components` Component Playground.
 * Production builds gate all playground resolution via `import.meta.env.DEV === false`.
 */

export const DEV_PLAYGROUND_PATH = '/dev/components';

export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '').toLowerCase();
}

export function isDevPlaygroundPath(pathname: string): boolean {
  return normalizePathname(pathname) === DEV_PLAYGROUND_PATH;
}

export function shouldRenderDevPlayground(pathname: string, isDevBuild: boolean): boolean {
  return isDevBuild && isDevPlaygroundPath(pathname);
}
