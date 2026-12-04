/** True when the query is empty or any of the texts contains it (ignoring case). */
export function matchesQuery(query: string, texts: string[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return texts.some(text => text.toLowerCase().includes(q));
}
