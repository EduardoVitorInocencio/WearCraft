import { isDevPlaygroundPath, normalizePathname } from './devRoute.ts';

export const STUDIO_PATH = '/studio';
export const DESIGNS_PATH = '/designs';

export type AppRoute = 'home' | 'studio' | 'designs' | 'playground' | 'not-found';

export function resolveAppRoute(pathname: string, isDevBuild: boolean): AppRoute {
  const path = normalizePathname(pathname);
  if (isDevPlaygroundPath(path)) return isDevBuild ? 'playground' : 'home';
  if (path === '/') return 'home';
  if (path === STUDIO_PATH) return 'studio';
  if (path === DESIGNS_PATH) return 'designs';
  return 'not-found';
}
