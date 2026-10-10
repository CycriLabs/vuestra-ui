/** Name to display; empty names are rendered as "Untitled" by callers. */
export function displayName(name: string | null | undefined): string {
  // zero-width characters, e.g. from notes created by earlier versions
  return (name ?? '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
}
