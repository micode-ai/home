import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import ResourcesPage from './ResourcesPage.svelte';
import { loadTranslations } from '../services/i18n';
import { languageStore } from '../stores/languageStore';
import { RESOURCES, resourcePath } from '../services/resources';
import pl from '../data/pl.json';
import en from '../data/en.json';
import ru from '../data/ru.json';

const files = Object.keys(import.meta.glob('/public/downloads/resources/*.md', { query: '?raw' }));

beforeAll(() => loadTranslations({ pl, en, ru }));
beforeEach(() => {
  languageStore.set('en');
  localStorage.clear();
  window.gtag = undefined;
});

describe('resources data', () => {
  it.each(['pl', 'en', 'ru'] as const)('every resource has a file in %s', (l) => {
    for (const r of RESOURCES) {
      expect(files).toContain(`/public${resourcePath(r.id, l, r.format)}`);
    }
  });

  it('has identical resources.* key sets in every locale', () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(pl.resources)).toEqual(keys(en.resources));
    expect(keys(ru.resources)).toEqual(keys(en.resources));
    expect(keys(pl.resources.items)).toEqual(keys(en.resources.items));
    expect(keys(ru.resources.items)).toEqual(keys(en.resources.items));
  });
});

describe('ResourcesPage', () => {
  it('renders a card with a download link per resource for the current language', () => {
    render(ResourcesPage);
    expect(screen.getByRole('heading', { level: 1, name: en.resources.title })).toBeTruthy();
    const links = screen.getAllByRole('link', { name: /^Download:/ });
    expect(links).toHaveLength(RESOURCES.length);
    expect(links[0].getAttribute('href')).toBe('/downloads/resources/ai-project-brief-en.md');
    expect(links[0].hasAttribute('download')).toBe(true);
  });

  it('points to the Russian files in ru', () => {
    languageStore.set('ru');
    render(ResourcesPage);
    const link = screen.getAllByRole('link', { name: new RegExp(`^${ru.resources.download}:`) })[0];
    expect(link.getAttribute('href')).toBe('/downloads/resources/ai-project-brief-ru.md');
  });

  it('tracks downloads only with analytics consent', async () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    render(ResourcesPage);
    const link = screen.getAllByRole('link', { name: /^Download:/ })[0];
    link.addEventListener('click', (e) => e.preventDefault());
    await fireEvent.click(link);
    expect(gtag).not.toHaveBeenCalled();

    localStorage.setItem('cookieConsent', 'accepted');
    await fireEvent.click(link);
    expect(gtag).toHaveBeenCalledWith('event', 'resource_download', expect.objectContaining({ resource_id: 'ai-project-brief', resource_language: 'en' }));
  });
});
