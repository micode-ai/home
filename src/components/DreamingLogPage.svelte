<script lang="ts">
  import { languageStore } from '../stores/languageStore';
  import { t } from '../services/i18n';
  import { withLocale } from '../services/locale';
  import log from '../data/dreaming-log.json';

  const lang = $derived($languageStore);
  const tr = (key: string) => t(`dreaming.${key}`, lang);
  const fmt = (iso: string | null) => (iso ? iso : '—');

  const stats = $derived([
    { id: 'ideas', value: log.ideas.total, label: tr('statIdeas') },
    { id: 'shipped', value: (log.ideas.byStatus as Record<string, number>).shipped ?? 0, label: tr('statShipped') },
    { id: 'debt', value: log.techDebt.total, label: tr('statDebt') },
    { id: 'plans', value: log.plans.total, label: tr('statPlans') },
  ]);
</script>

<article class="dl-page" aria-labelledby="dl-title">
  <div class="dl-inner">
    <nav class="dl-breadcrumb" aria-label="Breadcrumb">
      <a href={withLocale('/', lang)}>{t('header.companyName', lang)}</a>
    </nav>
    <h1 id="dl-title">{tr('title')}</h1>
    <p class="dl-intro">{tr('intro')}</p>

    <ul class="dl-stats" aria-label={tr('statsLabel')}>
      {#each stats as s (s.id)}
        <li data-stat={s.id}><strong>{s.value}</strong><span>{s.label}</span></li>
      {/each}
    </ul>
    <p class="dl-meta">
      {tr('lastActivity')}: <time datetime={log.lastActivity ?? undefined}>{fmt(log.lastActivity)}</time>
      · {tr('refreshed')}: <time datetime={log.generatedAt ?? undefined}>{fmt(log.generatedAt?.slice(0, 10) ?? null)}</time>
    </p>

    {#if log.ideas.featured.length}
      <section aria-labelledby="dl-shipped">
        <h2 id="dl-shipped">{tr('shippedTitle')}</h2>
        <ul class="dl-list">
          {#each log.ideas.featured as f (f.title)}
            <li><span>{f.title}</span><time datetime={f.date ?? undefined}>{fmt(f.date)}</time></li>
          {/each}
        </ul>
      </section>
    {/if}

    <section aria-labelledby="dl-policy">
      <h2 id="dl-policy">{tr('policyTitle')}</h2>
      <p>{tr('policy')}</p>
    </section>

    <p>
      <a class="dl-link" href={withLocale('/blog/self-improving-agent-teams/', lang)}>{tr('backToPost')}</a>
    </p>
  </div>
</article>

<style>
  .dl-page { padding: 6rem 1rem 4rem; }
  .dl-inner { max-width: 820px; margin: 0 auto; }
  .dl-breadcrumb { margin-bottom: 1rem; font-size: 0.9rem; }
  h1 { font-family: 'Poppins', sans-serif; margin: 0 0 0.75rem; }
  .dl-intro { font-size: 1.1rem; line-height: 1.6; }
  .dl-stats { list-style: none; padding: 0; margin: 2rem 0 0.75rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
  .dl-stats li { border: 1px solid rgba(128, 128, 128, 0.35); border-radius: 12px; padding: 1rem; display: flex; flex-direction: column; gap: 0.25rem; }
  .dl-stats strong { font-size: 2rem; font-family: 'Poppins', sans-serif; }
  .dl-stats span, .dl-meta { opacity: 0.8; font-size: 0.9rem; }
  .dl-list { list-style: none; padding: 0; margin: 0; }
  .dl-list li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.6rem 0; border-bottom: 1px solid rgba(128, 128, 128, 0.25); }
  .dl-list time { opacity: 0.7; white-space: nowrap; }
  .dl-link { font-weight: 600; }
  section { margin-top: 2rem; }
</style>
