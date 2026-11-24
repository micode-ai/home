<script lang="ts">
  import { t } from '../services/i18n';
  import { track } from '../services/tracking';
  import { copyToClipboard } from '../services/clipboard';
  import {
    BRIEF_STEPS, emptyBrief, isStepComplete, toggleOption, buildBriefText, MAX_TEXT_LENGTH,
    type BriefAnswers
  } from '../services/projectBrief';
  import type { Language } from '../stores/languageStore';

  let { lang, preselectGoal = '' }: { lang: Language; preselectGoal?: string } = $props();

  let answers = $state<BriefAnswers>(emptyBrief(preselectGoal));
  let stepIndex = $state(0);
  let done = $state(false);
  let started = false;
  let copyState = $state<'idle' | 'copied' | 'error'>('idle');

  const total = BRIEF_STEPS.length;
  const step = $derived(BRIEF_STEPS[stepIndex]);
  const canAdvance = $derived(isStepComplete(step.id, answers));
  const briefText = $derived(buildBriefText(answers, (k) => t(k, lang)));
  const isLast = $derived(stepIndex === total - 1);
  const nextKey = $derived(
    isLast ? 'brief.summary'
    : !step.required && answers[step.id].length === 0 ? 'brief.skip'
    : 'brief.next'
  );
  const copyLabel = $derived(
    copyState === 'copied' ? t('brief.copied', lang)
    : copyState === 'error' ? t('brief.copyFailed', lang)
    : t('brief.copy', lang)
  );

  function markStarted() {
    if (started) return;
    started = true;
    track('brief_start');
  }

  function isSelected(slug: string): boolean {
    const v = answers[step.id];
    return Array.isArray(v) ? v.includes(slug) : v === slug;
  }

  function choose(slug: string) {
    markStarted();
    if (step.id === 'data' || step.id === 'integrations') {
      answers[step.id] = toggleOption(answers[step.id], slug);
    } else if (step.id === 'goal' || step.id === 'timeline' || step.id === 'budget') {
      answers[step.id] = slug;
    }
  }

  function next() {
    if (!canAdvance) return;
    if (isLast) {
      done = true;
      track('brief_complete', { goal: answers.goal, budget: answers.budget, timeline: answers.timeline });
      return;
    }
    stepIndex += 1;
    track('brief_step', { step: BRIEF_STEPS[stepIndex].id });
  }

  function back() {
    if (done) done = false;
    else if (stepIndex > 0) stepIndex -= 1;
  }

  function restart() {
    answers = emptyBrief(preselectGoal);
    stepIndex = 0;
    done = false;
  }

  function sendToForm() {
    window.dispatchEvent(new CustomEvent('micode:prefill-message', { detail: { message: briefText } }));
    track('brief_send', { goal: answers.goal });
    document.getElementById('contact')?.scrollIntoView?.({ behavior: 'smooth' });
  }

  async function copyBrief() {
    const ok = await copyToClipboard(briefText);
    copyState = ok ? 'copied' : 'error';
    setTimeout(() => (copyState = 'idle'), 2000);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([briefText], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'micode-project-brief.txt';
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<section class="brief" id="brief" aria-labelledby="brief-title" data-testid="brief-builder">
  <h2 id="brief-title">{t('brief.title', lang)}</h2>
  <p class="brief-sub">{t('brief.subtitle', lang)}</p>

  {#if !done}
    <p class="brief-progress" aria-live="polite" data-testid="brief-progress">
      {t('brief.step', lang).replace('{n}', String(stepIndex + 1)).replace('{total}', String(total))}
    </p>
    <fieldset class="brief-fieldset">
      <legend>{t(`brief.steps.${step.id}.question`, lang)}</legend>
      <p class="brief-hint">{t(`brief.steps.${step.id}.hint`, lang)}</p>

      {#if step.kind === 'text'}
        <textarea
          rows="4"
          maxlength={MAX_TEXT_LENGTH}
          aria-label={t(`brief.steps.${step.id}.question`, lang)}
          placeholder={t(`brief.steps.${step.id}.placeholder`, lang)}
          bind:value={answers.process}
          oninput={markStarted}
        ></textarea>
      {:else}
        {#each step.options as slug (step.id + slug)}
          <label class="brief-option">
            <input
              type={step.kind === 'single' ? 'radio' : 'checkbox'}
              name={`brief-${step.id}`}
              value={slug}
              checked={isSelected(slug)}
              onchange={() => choose(slug)}
            />
            <span>{t(`brief.steps.${step.id}.options.${slug}`, lang)}</span>
          </label>
        {/each}
      {/if}
    </fieldset>

    <div class="brief-nav">
      <button type="button" class="brief-btn" onclick={back} disabled={stepIndex === 0}>{t('brief.back', lang)}</button>
      <button type="button" class="brief-btn brief-primary" onclick={next} disabled={!canAdvance} data-testid="brief-next">
        {t(nextKey, lang)}
      </button>
    </div>
  {:else}
    <h3>{t('brief.summary', lang)}</h3>
    <p class="brief-hint">{t('brief.summaryHint', lang)}</p>
    <pre class="brief-summary" data-testid="brief-summary">{briefText}</pre>
    <div class="brief-nav">
      <button type="button" class="brief-btn brief-primary" onclick={sendToForm} data-testid="brief-send">{t('brief.send', lang)}</button>
      <button type="button" class="brief-btn" onclick={copyBrief} aria-live="polite" data-testid="brief-copy">{copyLabel}</button>
      <button type="button" class="brief-btn" onclick={download} data-testid="brief-download">{t('brief.download', lang)}</button>
      <button type="button" class="brief-btn" onclick={back}>{t('brief.back', lang)}</button>
      <button type="button" class="brief-btn" onclick={restart}>{t('brief.restart', lang)}</button>
    </div>
  {/if}

  <p class="brief-plain"><a href="#contact">{t('brief.plainForm', lang)}</a></p>
</section>

<style>
  .brief { max-width: 720px; margin: 2rem auto; padding: 1.75rem; border: 1px solid var(--color-border, #e2e8f0); border-radius: 16px; background: var(--color-bg-primary, #fff); }
  h2 { margin: 0 0 0.5rem; font-family: var(--font-heading); color: var(--color-text-primary, #1e293b); }
  .brief-sub, .brief-hint, .brief-progress { color: var(--color-text-secondary, #475569); font-size: 0.9375rem; margin: 0.25rem 0 0.75rem; }
  .brief-fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem; }
  legend { font-weight: 700; font-size: 1.125rem; color: var(--color-text-primary, #1e293b); padding: 0; }
  .brief-option { display: flex; align-items: center; gap: 0.6rem; min-height: 44px; padding: 0 0.75rem; border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; cursor: pointer; color: var(--color-text-primary, #1e293b); }
  textarea { padding: 0.75rem; font: inherit; border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; background: var(--color-bg-secondary, #f8fafc); color: var(--color-text-primary, #1e293b); }
  .brief-nav { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem; }
  .brief-btn { min-height: 44px; padding: 0.5rem 1.1rem; font: inherit; font-weight: 600; border: 1px solid var(--color-border, #e2e8f0); border-radius: 999px; background: var(--color-bg-primary, #fff); color: var(--color-text-primary, #1e293b); cursor: pointer; }
  .brief-primary { background: var(--color-accent, #1e40af); border-color: transparent; color: #fff; }
  .brief-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .brief-summary { white-space: pre-wrap; padding: 1rem; background: var(--color-bg-secondary, #f8fafc); border-radius: 8px; font: inherit; color: var(--color-text-primary, #1e293b); }
  .brief-plain { margin: 1.25rem 0 0; font-size: 0.875rem; }
  .brief-plain a { color: var(--color-link, #1e40af); }
</style>
