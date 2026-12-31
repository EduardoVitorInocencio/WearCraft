import { isDevPlaygroundPath, normalizePathname } from './devRoute.ts';

export const STUDIO_PATH = '/studio';
export const DESIGNS_PATH = '/designs';
export const PREFERENCES_PATH = '/preferences';

export type AppRoute = 'home' | 'studio' | 'designs' | 'preferences' | 'playground' | 'not-found';

export function resolveAppRoute(pathname: string, isDevBuild: boolean): AppRoute {
  const path = normalizePathname(pathname);
  if (isDevPlaygroundPath(path)) return isDevBuild ? 'playground' : 'home';
  if (path === '/') return 'home';
  if (path === STUDIO_PATH) return 'studio';
  if (path === DESIGNS_PATH) return 'designs';
  if (path === PREFERENCES_PATH) return 'preferences';
  return 'not-found';
}
