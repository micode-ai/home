<script lang="ts">
  import { languageStore } from '../stores/languageStore';
  import { t } from '../services/i18n';
  import { withLocale } from '../services/locale';
  import { track } from '../services/tracking';
  import { PARTNER_MODELS } from '../services/partnerInquiry';
  import PartnerForm from './PartnerForm.svelte';

  const lang = $derived($languageStore);
  const tr = (key: string) => t(`partners.${key}`, lang);
  const companyName = $derived(t('header.companyName', lang));
  const FAQ = [1, 2, 3, 4, 5];

  // `toggle` fires on collapse too; only an expand is a signal of interest.
  function handleToggle(event: Event, n: number) {
    if ((event.currentTarget as HTMLDetailsElement).open) track('faq_open', { item_id: `partners-faq-${n}` });
  }
</script>

<article class="pp" aria-labelledby="pp-title">
  <div class="pp-hero">
    <div class="pp-inner">
      <nav class="pp-breadcrumb" aria-label="Breadcrumb">
        <a href={withLocale('/', lang)}>{companyName}</a>
      </nav>
      <h1 id="pp-title">{tr('title')}</h1>
      <p class="pp-intro">{tr('intro')}</p>
      <a class="pp-btn" href="#partner-form">{tr('cta')}</a>
    </div>
  </div>

  <div class="pp-body">
    <div class="pp-inner">
      <section aria-labelledby="pp-models-title">
        <h2 id="pp-models-title">{tr('modelsTitle')}</h2>
        <ul class="pp-grid">
          {#each PARTNER_MODELS as id (id)}
            <li class="pp-card">
              <h3>{tr(`models.${id}.title`)}</h3>
              <p>{tr(`models.${id}.how`)}</p>
              <p class="pp-meta">{tr(`models.${id}.fit`)}</p>
            </li>
          {/each}
        </ul>
      </section>

      <section aria-labelledby="pp-faq-title">
        <h2 id="pp-faq-title">{tr('faqTitle')}</h2>
        {#each FAQ as n (n)}
          <details ontoggle={(event) => handleToggle(event, n)}>
            <summary>{tr(`faq.q${n}`)}</summary>
            <p>{tr(`faq.a${n}`)}</p>
          </details>
        {/each}
      </section>

      <PartnerForm {lang} />
    </div>
  </div>
</article>

<style>
  .pp-hero { background: var(--color-bg-hero, #0f172a); color: #fff; padding: 4rem 2rem; }
  .pp-inner { max-width: 960px; margin: 0 auto; }
  .pp-breadcrumb { font-size: 0.875rem; opacity: 0.7; margin-bottom: 1.5rem; }
  .pp-breadcrumb a { color: inherit; text-decoration: none; }
  h1 { font-size: 2rem; font-weight: 700; margin: 0 0 0.75rem; line-height: 1.25; }
  .pp-intro { margin: 0 0 1.5rem; max-width: 640px; opacity: 0.9; line-height: 1.6; }
  .pp-btn {
    display: inline-block; background: var(--color-accent-dark, #ea580c); color: #fff;
    padding: 0.6rem 1.1rem; border-radius: 8px; font-weight: 600; text-decoration: none;
  }
  .pp-body { padding: 3rem 2rem; background: var(--color-bg-primary, #fff); }
  h2, h3, summary { color: var(--color-text-primary, #1e293b); }
  h2 { font-size: 1.5rem; margin: 0 0 1rem; }
  .pp-grid { list-style: none; padding: 0; margin: 0 0 2.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
  .pp-card { border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; padding: 1.25rem; }
  .pp-card h3 { font-size: 1.125rem; margin: 0 0 0.5rem; }
  p { line-height: 1.6; }
  .pp-card p, details p { color: var(--color-text-secondary, #475569); }
  .pp-card p { margin: 0 0 0.5rem; }
  .pp-meta { font-size: 0.875rem; }
  details { border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; padding: 0.875rem 1.25rem; margin-bottom: 0.75rem; }
  summary { cursor: pointer; font-weight: 600; }
  details p { margin: 0.75rem 0 0; }
  .pp-btn:focus-visible, .pp-breadcrumb a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  summary:focus-visible { outline: 3px solid var(--color-focus, #1e40af); outline-offset: 2px; }
  @media (max-width: 767px) { .pp-hero, .pp-body { padding-left: 1rem; padding-right: 1rem; } }
</style>
