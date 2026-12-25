<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { t } from '../services/i18n';
  import type { Language } from '../stores/languageStore';
  import { track } from '../services/tracking';
  import { computeReadingProgress } from '../services/readingProgress';
  import type { TocHeading } from '../services/articleToc';
  import { locate, resolveOffset, loadPosition, savePosition, clearPosition, type Position } from '../services/resumeReading';

  let { slug, lang, articleEl, headings }: {
    slug: string;
    lang: Language;
    articleEl: HTMLElement | undefined;
    headings: TocHeading[];
  } = $props();

  // Viewport y that counts as "where the reader is": just under the sticky header. Saving and
  // jumping use the same line, so a jump lands exactly where the position was taken.
  const LINE = 100;
  const SAVE_DELAY_MS = 500;

  let offer = $state<Position | null>(null);
  let loaded = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const message = $derived.by(() => {
    if (!offer) return '';
    const section = headings[offer.index - 1]?.text;
    return t(section ? 'blog.resume.prompt' : 'blog.resume.promptIntro', lang)
      .replace('{section}', () => section ?? '')
      .replace('{percent}', String(Math.round(offer.percent)));
  });

  function measure() {
    const body = articleEl!.getBoundingClientRect();
    const tops = [body.top];
    for (const { id } of headings) {
      const el = document.getElementById(id);
      if (el) tops.push(el.getBoundingClientRect().top);
    }
    return {
      tops,
      end: body.top + body.height,
      percent: computeReadingProgress(body.top, body.height, window.innerHeight),
    };
  }

  function save() {
    clearTimeout(timer);
    timer = undefined;
    // An open offer protects the record: reading on from the top must not overwrite it.
    if (!articleEl || offer) return;
    const { tops, end, percent } = measure();
    savePosition(slug, { ...locate(tops, end, LINE), percent });
  }

  function onScroll() {
    if (!articleEl) return;
    // Already there, by hand or by the browser's own scroll restoration.
    if (offer && measure().percent >= offer.percent - 2) offer = null;
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY_MS);
  }

  // Only a scroll that is still waiting to be saved, so leaving without scrolling changes nothing.
  function flush() {
    if (timer !== undefined) save();
  }

  function jump() {
    if (!offer || !articleEl) return;
    const { tops, end } = measure();
    const top = window.scrollY + resolveOffset(tops, end, offer.index, offer.ratio) - LINE;
    track('resume_reading', { slug, percent_scrolled: Math.round(offer.percent) });
    offer = null;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  function dismiss() {
    offer = null;
    clearPosition(slug);
  }

  $effect(() => {
    if (!articleEl || loaded) return;
    loaded = true;
    untrack(() => {
      // An explicit anchor link wins over the remembered position.
      if (window.location.hash) return;
      const saved = loadPosition(slug);
      if (saved && measure().percent < saved.percent - 2) offer = saved;
    });
  });

  onDestroy(() => clearTimeout(timer));
</script>

<svelte:window onscroll={onScroll} onpagehide={flush} />

{#if offer}
  <div class="resume-banner" role="region" aria-label={t('blog.resume.label', lang)}>
    <p class="resume-message">{message}</p>
    <button type="button" class="resume-jump" onclick={jump}>{t('blog.resume.jump', lang)}</button>
    <button type="button" class="resume-dismiss" aria-label={t('blog.resume.dismiss', lang)} onclick={dismiss}>
      <span aria-hidden="true">×</span>
    </button>
  </div>
{/if}

<style>
  .resume-banner {
    position: fixed;
    right: 1rem;
    bottom: 1rem;
    z-index: 40; /* over the sticky header's level, under modals */
    display: flex;
    align-items: center;
    gap: 0.75rem;
    max-width: min(28rem, calc(100vw - 2rem));
    padding: 0.75rem 0.75rem 0.75rem 1rem;
    background: var(--color-bg-primary, #fff);
    color: var(--color-text-primary, #1e293b);
    border: 1px solid var(--color-border, #e2e8f0);
    border-radius: var(--radius-lg, 0.75rem);
    box-shadow: var(--shadow-xl, 0 20px 25px -5px rgba(0, 0, 0, 0.08));
  }
  /* On a phone, leave room for the accessibility toolbar in the bottom-left corner. */
  @media (max-width: 600px) {
    .resume-banner { left: 60px; right: 0.5rem; max-width: none; }
  }
  .resume-message { flex: 1; margin: 0; font-size: 0.875rem; line-height: 1.4; overflow-wrap: anywhere; }
  button { cursor: pointer; border-radius: var(--radius-md, 0.5rem); font: inherit; }
  .resume-jump {
    padding: 0.5rem 0.875rem;
    border: none;
    background: var(--color-band-blue, #1e40af);
    color: #fff;
    font-size: 0.875rem;
    font-weight: 600;
  }
  .resume-dismiss {
    width: 2.75rem;
    height: 2.75rem;
    flex-shrink: 0;
    border: none;
    background: transparent;
    color: inherit;
    font-size: 1.5rem;
  }
  /* Two fixed bars would stack; the offer waits until the cookie choice is made. */
  :global(html.cookie-banner-visible) .resume-banner { display: none; }
  @media print {
    .resume-banner { display: none; }
  }
</style>
