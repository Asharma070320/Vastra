/**
 * Turns "silk, bridal #red" into ['silk', 'bridal', 'red'] and adds them to
 * the tags already there, skipping duplicates (case-insensitive).
 */
export function parseTags(raw: string, existing: string[]): string[] {
  const out = [...existing];
  raw
    .split(/[,\s]+/)
    .map(s => s.replace(/^#/, '').trim())
    .filter(Boolean)
    .forEach(tag => {
      if (!out.some(x => x.toLowerCase() === tag.toLowerCase())) {
        out.push(tag);
      }
    });
  return out;
}
