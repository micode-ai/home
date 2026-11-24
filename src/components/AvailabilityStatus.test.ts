import { describe, it, expect, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { loadTranslations } from '../services/i18n';
import en from '../data/en.json';
import pl from '../data/pl.json';
import ru from '../data/ru.json';
import AvailabilityStatus from './AvailabilityStatus.svelte';
import { languageStore } from '../stores/languageStore';

beforeAll(() => {
  loadTranslations({ en, pl, ru } as any);
  languageStore.set('en');
});

describe('AvailabilityStatus', () => {
  it('shows the configured default status', () => {
    render(AvailabilityStatus, { props: { status: 'available' } });
    expect(screen.getByTestId('availability-status').textContent).toContain('Available for new projects');
  });
  it('shows limited status', () => {
    render(AvailabilityStatus, { props: { status: 'limited' } });
    expect(screen.getByTestId('availability-status').textContent).toContain('Limited');
  });
  it('shows booked-from month', () => {
    render(AvailabilityStatus, { props: { status: 'booked', bookedFrom: '2027-02' } });
    const txt = screen.getByTestId('availability-status').textContent!;
    expect(txt).toContain('February 2027');
  });
  it('falls back to limited when booked date invalid', () => {
    render(AvailabilityStatus, { props: { status: 'booked', bookedFrom: 'oops' } });
    expect(screen.getByTestId('availability-status').textContent).toContain('Limited');
  });
  it('has parity of keys in all locales', () => {
    for (const l of [en, pl, ru] as any[]) {
      expect(Object.keys(l.availability).sort()).toEqual(['available', 'booked', 'label', 'limited']);
    }
  });
});
