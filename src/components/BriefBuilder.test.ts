import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { loadTranslations } from '../services/i18n';
import BriefBuilder from './BriefBuilder.svelte';
import plTranslations from '../data/pl.json';
import enTranslations from '../data/en.json';
import ruTranslations from '../data/ru.json';

beforeAll(() => {
  loadTranslations({
    pl: plTranslations as Record<string, any>,
    en: enTranslations as Record<string, any>,
    ru: ruTranslations as Record<string, any>,
  });
});

describe('BriefBuilder', () => {
  it('has the same brief keys in all three locales', () => {
    const keys = (o: any, p = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k]));
    const en = keys((enTranslations as any).brief).sort();
    expect(keys((plTranslations as any).brief).sort()).toEqual(en);
    expect(keys((ruTranslations as any).brief).sort()).toEqual(en);
  });

  it('blocks Next until a required answer is chosen and walks to the summary', async () => {
    const handler = vi.fn();
    window.addEventListener('micode:prefill-message', handler);
    render(BriefBuilder, { lang: 'en' });
    const next = () => screen.getByTestId('brief-next') as HTMLButtonElement;

    expect(next().disabled).toBe(true);
    await fireEvent.click(screen.getByLabelText('An AI agent that does tasks for us'));
    expect(next().disabled).toBe(false);
    await fireEvent.click(next()); // -> process (optional)
    expect(screen.getByTestId('brief-progress').textContent).toContain('Step 2 of 6');
    expect(next().disabled).toBe(false);
    await fireEvent.click(next()); // -> data
    expect(next().disabled).toBe(true);
    await fireEvent.click(screen.getByLabelText('CRM / sales data'));
    await fireEvent.click(next()); // -> integrations (optional)
    await fireEvent.click(next()); // -> timeline
    await fireEvent.click(screen.getByLabelText('Flexible'));
    await fireEvent.click(next()); // -> budget
    await fireEvent.click(screen.getByLabelText('Not sure'));
    await fireEvent.click(next()); // -> summary

    const summary = screen.getByTestId('brief-summary').textContent!;
    expect(summary).toContain('Goal: An AI agent that does tasks for us');
    expect(summary).toContain('Data sources: CRM / sales data');
    expect(summary).not.toContain('Integrations');

    await fireEvent.click(screen.getByTestId('brief-send'));
    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail.message).toBe(summary);
    window.removeEventListener('micode:prefill-message', handler);
  });

  it('preselects a goal and renders in Polish', () => {
    render(BriefBuilder, { lang: 'pl', preselectGoal: 'chatbot' });
    expect(screen.getByText('Zaplanuj projekt AI w 2 minuty')).toBeTruthy();
    expect((screen.getByTestId('brief-next') as HTMLButtonElement).disabled).toBe(false);
  });
});
