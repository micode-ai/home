<script lang="ts">
  import { languageStore } from '../stores/languageStore';
  import { t } from '../services/i18n';
  import { withLocale } from '../services/locale';
  import { RESOURCES, resourcePath, trackResourceDownload } from '../services/resources';

  const lang = $derived($languageStore);
  const tr = (key: string) => t(`resources.${key}`, lang);
  const companyName = $derived(t('header.companyName', lang));
</script>

<article class="res-page" aria-labelledby="res-title">
  <div class="res-hero">
    <div class="res-inner">
      <nav class="res-breadcrumb" aria-label="Breadcrumb">
        <a href={withLocale('/', lang)}>{companyName}</a>
      </nav>
      <h1 id="res-title" class="res-title">{tr('title')}</h1>
      <p class="res-intro">{tr('intro')}</p>
    </div>
  </div>

  <div class="res-body">
    <div class="res-inner">
      <ul class="res-grid">
        {#each RESOURCES as res (res.id)}
          {@const title = tr(`items.${res.id}.title`)}
          <li class="res-card">
            <h2>{title}</h2>
            <p>{tr(`items.${res.id}.description`)}</p>
            <p class="res-meta">{tr('formatLabel')}: {tr(`formats.${res.format}`)} · {tr('languageLabel')}: {lang.toUpperCase()}</p>
            <a
              class="res-btn"
              href={resourcePath(res.id, lang, res.format)}
              download
              aria-label={`${tr('download')}: ${title}`}
              onclick={() => trackResourceDownload(res.id, lang)}
            >{tr('download')}</a>
          </li>
        {/each}
      </ul>
      <p class="res-note">{tr('noEmail')}</p>
      <section class="res-cta" aria-labelledby="res-cta-title">
        <h2 id="res-cta-title">{tr('ctaTitle')}</h2>
        <p>{tr('ctaText')}</p>
        <a class="res-btn" href={withLocale('/#contact', lang)}>{tr('ctaButton')}</a>
      </section>
    </div>
  </div>
</article>

<style>
  .res-hero { background: var(--color-bg-hero, #0f172a); color: #fff; padding: 4rem 2rem; }
  .res-inner { max-width: 960px; margin: 0 auto; }
  .res-breadcrumb { font-size: 0.875rem; opacity: 0.7; margin-bottom: 1.5rem; }
  .res-breadcrumb a { color: inherit; text-decoration: none; }
  .res-title { font-size: 2rem; font-weight: 700; margin: 0 0 0.75rem; line-height: 1.25; }
  .res-intro { margin: 0; max-width: 640px; opacity: 0.9; }
  .res-body { padding: 3rem 2rem; background: var(--color-bg-primary, #fff); }
  .res-grid { list-style: none; padding: 0; margin: 0 0 1.5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 1rem; }
  .res-card { border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .res-card h2 { font-size: 1.125rem; margin: 0; color: var(--color-text-primary, #1e293b); }
  .res-card p { margin: 0; line-height: 1.6; color: var(--color-text-secondary, #475569); }
  .res-card .res-meta { font-size: 0.875rem; }
  .res-card .res-btn { margin-top: auto; align-self: flex-start; }
  .res-btn {
    display: inline-block; background: var(--color-accent-dark, #ea580c); color: #fff;
    padding: 0.6rem 1.1rem; border-radius: 8px; font-weight: 600; text-decoration: none;
  }
  .res-btn:hover { background: var(--color-accent, #f97316); }
  .res-btn:focus-visible, .res-breadcrumb a:focus-visible { outline: 3px solid var(--color-focus, #1e40af); outline-offset: 2px; }
  .res-hero a:focus-visible { outline-color: #fff; }
  .res-note { font-size: 0.875rem; color: var(--color-text-secondary, #475569); }
  .res-cta { margin-top: 2rem; padding: 1.5rem; border-radius: 8px; background: var(--color-bg-secondary, #f1f5f9); }
  .res-cta h2 { margin: 0 0 0.5rem; font-size: 1.25rem; color: var(--color-text-primary, #1e293b); }
  .res-cta p { margin: 0 0 1rem; color: var(--color-text-secondary, #475569); }
</style>
