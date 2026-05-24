/**
 * Tiny class-name joiner. No tailwind-merge to keep deps small;
 * relies on the call site to not double-up conflicting utilities.
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}
