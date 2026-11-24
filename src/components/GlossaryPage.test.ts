import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { loadTranslations } from '../services/i18n';
import { languageStore } from '../stores/languageStore';
import glossary from '../data/glossary.json';
import GlossaryPage from './GlossaryPage.svelte';

const dictionary = (glossaryTitle: string, glossaryIntro: string, backToMicode: string) => ({
  header: { companyName: 'MiCode Sp. z o.o.' },
  blog: { backToMicode },
  glossary: { title: glossaryTitle, intro: glossaryIntro, fullDefinitionLink: 'Full definition →', searchLabel: 'Search terms', searchPlaceholder: 'Search', searchEmpty: 'No terms match “{query}”.' },
});

beforeAll(() => {
  loadTranslations({
    pl: dictionary('Słownik pojęć', 'Definicje terminów.', '← Powrót do MiCode'),
    en: dictionary('Glossary', 'Term definitions.', '← Back to MiCode'),
    ru: dictionary('Глоссарий', 'Определения терминов.', '← На сайт MiCode'),
  });
});

beforeEach(() => {
  languageStore.set('pl');
});

const alphabetical = [...glossary].sort((a, b) => a.terms[0].localeCompare(b.terms[0]));

describe('GlossaryPage', () => {
  it('renders the localized title and intro', () => {
    render(GlossaryPage);
    expect(screen.getByRole('heading', { level: 1, name: 'Słownik pojęć' })).toBeTruthy();
    expect(screen.getByText('Definicje terminów.')).toBeTruthy();
  });

  it('renders every glossary entry as a heading with a stable id anchor', () => {
    const { container } = render(GlossaryPage);
    for (const entry of glossary) {
      const section = container.querySelector(`#${entry.id}`);
      expect(section, `missing section for "${entry.id}"`).toBeTruthy();
      expect(section?.querySelector('h2')?.textContent).toBe(entry.terms[0]);
    }
  });

  it('orders entries alphabetically by their canonical surface form', () => {
    const { container } = render(GlossaryPage);
    const headings = Array.from(container.querySelectorAll('.glossary-entry h2')).map(
      (el) => el.textContent
    );
    expect(headings).toEqual(alphabetical.map((e) => e.terms[0]));
  });

  it('renders a quick-nav anchor link for every entry', () => {
    const { container } = render(GlossaryPage);
    const links = Array.from(container.querySelectorAll('.glossary-quicknav a'));
    expect(links).toHaveLength(glossary.length);
    for (const entry of glossary) {
      const link = links.find((a) => a.getAttribute('href') === `#${entry.id}`);
      expect(link, `missing quicknav link for "${entry.id}"`).toBeTruthy();
    }
  });

  it('renders definitions in the active language', () => {
    languageStore.set('en');
    const { container } = render(GlossaryPage);
    const ragEntry = glossary.find((e) => e.id === 'rag')!;
    const section = container.querySelector('#rag');
    expect(section?.querySelector('p')?.textContent).toBe(ragEntry.definitionEn);
  });

  it('links back to MiCode', () => {
    render(GlossaryPage);
    const link = screen.getByRole('link', { name: '← Powrót do MiCode' });
    expect(link.getAttribute('href')).toBe('/');
  });

  it('filters entries and quicknav chips as the user types', async () => {
    const { container } = render(GlossaryPage);
    await fireEvent.input(screen.getByRole('searchbox', { name: 'Search terms' }), { target: { value: 'rag' } });
    expect(container.querySelector('#rag')).toBeTruthy();
    expect(container.querySelectorAll('.glossary-entry').length).toBeLessThan(glossary.length);
    expect(container.querySelectorAll('.glossary-quicknav a').length).toBe(
      container.querySelectorAll('.glossary-entry').length
    );
  });

  it('shows an empty-state message when nothing matches', async () => {
    const { container } = render(GlossaryPage);
    await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'qqqzzzxxx' } });
    expect(container.querySelectorAll('.glossary-entry')).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toContain('qqqzzzxxx');
  });
});
