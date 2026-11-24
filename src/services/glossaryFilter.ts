export type FilterableGlossaryEntry = {
  id: string;
  terms: string[];
  definitionPl: string;
  definitionEn: string;
  definitionRu: string;
};

export type DefinitionKey = 'definitionPl' | 'definitionEn' | 'definitionRu';

/** Lower-case, strip diacritics ("zażółć" -> "zazołc"), collapse whitespace. */
export function normalizeQuery(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l').replace(/Ł/g, 'L')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Substring filter over every synonym in `terms` plus the active-language definition.
 * Blank query returns the input array unchanged (same order, same reference).
 */
export function filterGlossary<T extends FilterableGlossaryEntry>(
  entries: T[],
  query: string,
  definitionKey: DefinitionKey
): T[] {
  const q = normalizeQuery(query);
  if (!q) return entries;
  return entries.filter(
    (e) =>
      e.terms.some((term) => normalizeQuery(term).includes(q)) ||
      normalizeQuery(e[definitionKey]).includes(q)
  );
}
