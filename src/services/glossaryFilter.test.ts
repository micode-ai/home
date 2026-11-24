import { describe, it, expect } from 'vitest';
import { filterGlossary, normalizeQuery } from './glossaryFilter';

const e = (id: string, terms: string[], def: string) => ({
  id, terms, definitionPl: def, definitionEn: def, definitionRu: def,
});
const entries = [
  e('llm', ['LLM', 'large language model'], 'Model trained on text.'),
  e('rag', ['RAG'], 'Looks up documents first.'),
  e('regon', ['REGON'], 'Zażółć numer.'),
];

describe('filterGlossary', () => {
  it('returns all entries for a blank query', () => {
    expect(filterGlossary(entries, '  ', 'definitionEn')).toBe(entries);
  });
  it('matches secondary synonyms', () => {
    expect(filterGlossary(entries, 'large language', 'definitionEn').map((x) => x.id)).toEqual(['llm']);
  });
  it('is case-insensitive on terms', () => {
    expect(filterGlossary(entries, 'rag', 'definitionEn').map((x) => x.id)).toEqual(['rag']);
  });
  it('matches definition text', () => {
    expect(filterGlossary(entries, 'documents', 'definitionEn').map((x) => x.id)).toEqual(['rag']);
  });
  it('ignores diacritics', () => {
    expect(filterGlossary(entries, 'zazolc', 'definitionPl').map((x) => x.id)).toEqual(['regon']);
  });
  it('returns empty for no match', () => {
    expect(filterGlossary(entries, 'zzz', 'definitionEn')).toEqual([]);
  });
  it('normalizeQuery collapses whitespace', () => {
    expect(normalizeQuery('  A   B ')).toBe('a b');
  });
});
