/**
 * Lightweight class name joiner for WearCraft UI primitives.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
