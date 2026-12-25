import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import emailjs from '@emailjs/browser';
import PartnersPage from './PartnersPage.svelte';
import { loadTranslations } from '../services/i18n';
import { languageStore } from '../stores/languageStore';
import pl from '../data/pl.json';
import en from '../data/en.json';
import ru from '../data/ru.json';

vi.mock('@emailjs/browser', () => ({ default: { send: vi.fn().mockResolvedValue({}) } }));

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));

describe('PartnersPage', () => {
  beforeAll(() => loadTranslations({ pl, en, ru }));

  it('has the same partners keys in every locale', () => {
    expect(keys(en.partners)).toEqual(keys(pl.partners));
    expect(keys(ru.partners)).toEqual(keys(pl.partners));
  });

  it('shows three models and five FAQ entries', () => {
    languageStore.set('en');
    const { container } = render(PartnersPage);
    expect(container.querySelectorAll('.pp-card')).toHaveLength(3);
    expect(container.querySelectorAll('details')).toHaveLength(5);
  });

  it('blocks an empty form and sends a complete one', async () => {
    languageStore.set('en');
    render(PartnersPage);
    const submit = screen.getByRole('button', { name: 'Send inquiry' });
    await fireEvent.click(submit);
    expect(emailjs.send).not.toHaveBeenCalled();

    const fill = (label: string, value: string) =>
      fireEvent.input(screen.getByLabelText(label), { target: { value } });
    await fill(en.contact.name, 'Ann');
    await fill(en.contact.email, 'ann@studio.example');
    await fill('Company or business name', 'Studio');
    await fireEvent.change(screen.getByLabelText('Collaboration model'), { target: { value: 'whiteLabel' } });
    await fill('What kind of clients do you have?', 'Retail');
    await fill('An example project', 'Support bot');
    await fireEvent.click(screen.getByRole('checkbox'));
    await fireEvent.click(submit);

    expect(emailjs.send).toHaveBeenCalledTimes(1);
    const params = vi.mocked(emailjs.send).mock.calls[0][2] as Record<string, string>;
    expect(params.partner_model).toBe('whiteLabel');
    expect(params.message).toContain('Studio');
    expect(await screen.findByRole('status')).toHaveTextContent('Thank you');
  });
});
