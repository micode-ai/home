import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import DreamingLogPage from './DreamingLogPage.svelte';
import { loadTranslations } from '../services/i18n';
import { languageStore } from '../stores/languageStore';
import log from '../data/dreaming-log.json';
import pl from '../data/pl.json';
import en from '../data/en.json';
import ru from '../data/ru.json';

beforeAll(() => loadTranslations({ pl, en, ru }));
beforeEach(() => languageStore.set('en'));

describe('DreamingLogPage', () => {
  it('has identical dreaming.* keys in every locale', () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(pl.dreaming)).toEqual(keys(en.dreaming));
    expect(keys(ru.dreaming)).toEqual(keys(en.dreaming));
  });

  it('renders heading, counts and a link back to the post', () => {
    render(DreamingLogPage);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(en.dreaming.title);
    expect(screen.getByText(String(log.ideas.total))).toBeTruthy();
    expect(
      screen.getByRole('link', { name: en.dreaming.backToPost }).getAttribute('href'),
    ).toContain('self-improving-agent-teams');
  });

  it('never ships tech-debt titles in the feed', () => {
    expect(Object.keys(log.techDebt).sort()).toEqual(['closed', 'thisMonth', 'total']);
  });
});
