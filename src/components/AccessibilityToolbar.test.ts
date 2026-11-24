import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import { tick } from 'svelte';
import { loadTranslations } from '../services/i18n';
import { languageStore } from '../stores/languageStore';
import AccessibilityToolbar from './AccessibilityToolbar.svelte';
import pl from '../data/pl.json';
import en from '../data/en.json';
import ru from '../data/ru.json';

beforeAll(() => {
  loadTranslations({ pl, en, ru } as never);
});

afterEach(() => {
  cleanup();
  languageStore.set('pl');
});

describe('AccessibilityToolbar i18n', () => {
  it('renders Polish labels by default', () => {
    const { getByText, getByLabelText } = render(AccessibilityToolbar);
    expect(getByText('Skala szarości')).toBeTruthy();
    expect(getByText('Tryb ciemny')).toBeTruthy();
    expect(getByLabelText('Zresetuj wszystkie ustawienia dostępności')).toBeTruthy();
  });

  it('switches labels reactively to Russian and English', async () => {
    const { getByText, queryByText } = render(AccessibilityToolbar);
    languageStore.set('ru');
    await tick();
    expect(getByText('Оттенки серого')).toBeTruthy();
    expect(getByText('Тёмный режим')).toBeTruthy();
    languageStore.set('en');
    await tick();
    expect(getByText('Grayscale')).toBeTruthy();
    expect(queryByText('Оттенки серого')).toBeNull();
  });

  it('has the same a11yToolbar keys in all locales', () => {
    const keys = (o: any) => Object.keys(o.a11yToolbar).sort();
    expect(keys(en)).toEqual(keys(pl));
    expect(keys(en)).toEqual(keys(ru));
  });
});
