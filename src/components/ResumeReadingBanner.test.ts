import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import { loadTranslations } from '../services/i18n';
import { loadPosition, savePosition } from '../services/resumeReading';
import plTranslations from '../data/pl.json';
import enTranslations from '../data/en.json';
import ruTranslations from '../data/ru.json';
import ResumeReadingBanner from './ResumeReadingBanner.svelte';

const headings = [{ id: 'one', text: 'One' }, { id: 'two', text: 'Two' }, { id: 'three', text: 'Three' }];
const saved = { index: 2, ratio: 0.5, percent: 62 };

// A 4000px article with a section every 1000px in an 800px viewport; `scrolled` moves it up.
let scrolled = 0;
let articleEl: HTMLElement;
const rect = (top: number, height: number) => () => ({ top, height }) as DOMRect;

function scrollArticle(to: number) {
  scrolled = to;
  articleEl.getBoundingClientRect = rect(-scrolled, 4000);
  headings.forEach(({ id }, i) => {
    document.getElementById(id)!.getBoundingClientRect = rect((i + 1) * 1000 - scrolled, 40);
  });
}

const show = (lang: 'pl' | 'en' | 'ru' = 'en') =>
  render(ResumeReadingBanner, { props: { slug: 'a', lang, articleEl, headings } });

beforeAll(() => {
  loadTranslations({ pl: plTranslations, en: enTranslations, ru: ruTranslations } as any);
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  window.innerHeight = 800;
  window.scrollTo = vi.fn();
  articleEl = document.createElement('div');
  articleEl.innerHTML = headings.map((h) => `<h2 id="${h.id}"></h2>`).join('');
  document.body.appendChild(articleEl);
  scrollArticle(0);
});

afterEach(() => {
  vi.useRealTimers();
  articleEl.remove();
  window.location.hash = '';
});

describe('ResumeReadingBanner', () => {
  it('stays hidden with nothing saved', () => {
    expect(show().queryByRole('region')).toBeNull();
  });

  it.each([
    ['en', 'Continue from “Two” (62%)'],
    ['pl', 'Czytaj dalej od „Two” (62%)'],
    ['ru', 'Продолжить с раздела «Two» (62%)'],
  ] as const)('offers the saved section in %s', (lang, text) => {
    savePosition('a', saved);
    expect(show(lang).getByText(text)).toBeTruthy();
  });

  it('gives way to an explicit hash', () => {
    savePosition('a', saved);
    window.location.hash = '#one';
    expect(show().queryByRole('region')).toBeNull();
  });

  it('jumps to the saved point', async () => {
    savePosition('a', saved);
    const view = show();
    await fireEvent.click(view.getByText('Jump'));
    // Halfway through section two (2000..3000), less the 100px header line.
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 2400, behavior: 'smooth' });
    expect(view.queryByRole('region')).toBeNull();
  });

  it('forgets the position on dismiss', async () => {
    savePosition('a', saved);
    const view = show();
    await fireEvent.click(view.getByRole('button', { name: 'Dismiss' }));
    expect(view.queryByRole('region')).toBeNull();
    expect(loadPosition('a')).toBeNull();
  });

  it('does not overwrite the saved position while the offer is open', async () => {
    savePosition('a', saved);
    show();
    scrollArticle(600);
    await fireEvent.scroll(window);
    vi.advanceTimersByTime(1000);
    expect(loadPosition('a')?.percent).toBe(62);
  });

  it('closes once the reader reaches the saved point', async () => {
    savePosition('a', saved);
    const view = show();
    scrollArticle(2400);
    await fireEvent.scroll(window);
    expect(view.queryByRole('region')).toBeNull();
  });

  it('saves after scrolling stops', async () => {
    show();
    scrollArticle(1600);
    await fireEvent.scroll(window);
    expect(loadPosition('a')).toBeNull();
    vi.advanceTimersByTime(500);
    expect(loadPosition('a')).toMatchObject({ index: 1, ratio: 0.7, percent: 50 });
  });

  it('saves at once when the page is left', async () => {
    show();
    scrollArticle(1600);
    await fireEvent.scroll(window);
    await fireEvent(window, new Event('pagehide'));
    expect(loadPosition('a')?.percent).toBe(50);
  });
});
