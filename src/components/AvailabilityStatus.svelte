<script lang="ts">
  import { languageStore } from '../stores/languageStore';
  import { t } from '../services/i18n';
  import availability from '../data/availability.json';

  type Status = 'available' | 'limited' | 'booked';
  interface Props {
    placement?: 'hero' | 'contact';
    status?: Status;
    /** "YYYY-MM" — month from which new projects are accepted (status "booked") */
    bookedFrom?: string | null;
  }

  let {
    placement = 'contact',
    status = availability.status as Status,
    bookedFrom = availability.bookedFrom
  }: Props = $props();

  const LOCALES: Record<string, string> = { pl: 'pl-PL', en: 'en-US', ru: 'ru-RU' };

  function formatMonth(value: string | null | undefined, lang: string): string | null {
    const m = value ? /^(\d{4})-(\d{2})$/.exec(value) : null;
    if (!m) return null;
    const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1));
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(LOCALES[lang] ?? 'en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(date);
  }

  const text = $derived.by(() => {
    const lang = $languageStore;
    if (status === 'booked') {
      const month = formatMonth(bookedFrom, lang);
      if (month) return t('availability.booked', lang).replace('{date}', month);
      return t('availability.limited', lang);
    }
    return t(status === 'limited' ? 'availability.limited' : 'availability.available', lang);
  });
  const tone = $derived(status === 'available' ? 'available' : status === 'limited' ? 'limited' : 'booked');
</script>

<p
  class="availability availability--{placement} availability--{tone}"
  data-testid="availability-status"
  aria-label="{t('availability.label', $languageStore)}: {text}"
>
  <span class="dot" aria-hidden="true"></span>
  <span class="text">{text}</span>
</p>

<style>
  .availability {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: 0.9rem;
  }
  .availability--hero {
    margin-top: 1.25rem;
    color: rgba(255, 255, 255, 0.9);
  }
  .availability--contact {
    color: var(--color-text-secondary);
  }
  .dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    flex-shrink: 0;
    background: #16a34a;
  }
  .availability--limited .dot {
    background: #d97706;
  }
  .availability--booked .dot {
    background: #9ca3af;
  }
</style>
