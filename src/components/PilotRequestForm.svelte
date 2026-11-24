<script lang="ts">
  import emailjs from '@emailjs/browser';
  import { t } from '../services/i18n';
  import { track, trackConversion } from '../services/tracking';
  import type { Language } from '../stores/languageStore';
  import {
    USE_CASES, TEAM_SIZES, STARTS, emptyPilot, validatePilot, isHoneypotTripped, buildPilotMessage,
    type PilotData
  } from '../services/pilotRequest';

  let { lang, productId, productName }: { lang: Language; productId: string; productName: string } = $props();

  const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  let data = $state<PilotData>(emptyPilot());
  let errors = $state<Partial<Record<keyof PilotData, string>>>({});
  let gdprConsent = $state(false);
  let gdprError = $state('');
  let isSubmitting = $state(false);
  let isSubmitted = $state(false);
  let submitError = $state(false);
  let started = false;

  const L = (key: string) => t(`pilot.${key}`, lang);

  function handleStart() {
    if (started) return;
    started = true;
    track('form_start', { form: 'pilot', item_id: productId });
  }

  async function handleSubmit(event: Event) {
    event.preventDefault();
    errors = validatePilot(data, {
      nameRequired: t('contact.errors.nameRequired', lang),
      emailRequired: t('contact.errors.emailRequired', lang),
      emailInvalid: t('contact.errors.emailInvalid', lang),
      choiceRequired: L('errors.choiceRequired')
    });
    gdprError = gdprConsent ? '' : t('legal.gdprConsent.required', lang);

    if (Object.keys(errors).length > 0 || !gdprConsent) {
      track('form_error', { form: 'pilot', reason: 'validation', item_id: productId });
      return;
    }

    // Bots fill the hidden field: pretend success, send nothing, track nothing.
    if (isHoneypotTripped(data)) {
      isSubmitted = true;
      return;
    }

    isSubmitting = true;
    submitError = false;
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: data.name,
          from_email: data.email,
          message: buildPilotMessage(productName, productId, data, {
            heading: L('send'),
            useCase: L('useCase'),
            teamSize: L('teamSize'),
            start: L('start'),
            note: L('note')
          }),
          product_id: productId,
          use_case: data.useCase,
          team_size: data.teamSize,
          start: data.start
        },
        EMAILJS_PUBLIC_KEY
      );
      isSubmitted = true;
      data = emptyPilot();
      gdprConsent = false;
      trackConversion('generate_lead', { form: 'pilot', method: 'form', item_id: productId });
    } catch (err) {
      console.error('EmailJS error:', err);
      submitError = true;
      track('form_error', { form: 'pilot', reason: 'send_failed', item_id: productId });
    } finally {
      isSubmitting = false;
    }
  }
</script>

<section class="pilot" id="pilot" aria-labelledby="pilot-title">
  <h2 id="pilot-title" class="pilot-title">{L('title').replace('{name}', productName)}</h2>
  <p class="pilot-intro">{L('intro')}</p>

  {#if isSubmitted}
    <div class="pilot-success" role="status">{L('success')}</div>
  {:else}
    {#if submitError}
      <div class="pilot-error" role="alert">{t('contact.errors.submitFailed', lang)}</div>
    {/if}
    <form onsubmit={handleSubmit} oninput={handleStart} novalidate aria-labelledby="pilot-title">
      <div class="pilot-grid">
        <div class="field">
          <label for="pilot-name">{t('contact.name', lang)}</label>
          <input id="pilot-name" type="text" autocomplete="name" bind:value={data.name}
            aria-required="true" aria-invalid={errors.name ? 'true' : 'false'} />
          {#if errors.name}<span class="err" role="alert">{errors.name}</span>{/if}
        </div>
        <div class="field">
          <label for="pilot-email">{t('contact.email', lang)}</label>
          <input id="pilot-email" type="email" autocomplete="email" bind:value={data.email}
            aria-required="true" aria-invalid={errors.email ? 'true' : 'false'} />
          {#if errors.email}<span class="err" role="alert">{errors.email}</span>{/if}
        </div>
        <div class="field">
          <label for="pilot-usecase">{L('useCase')}</label>
          <select id="pilot-usecase" bind:value={data.useCase} aria-required="true" aria-invalid={errors.useCase ? 'true' : 'false'}>
            <option value="">{L('choose')}</option>
            {#each USE_CASES as v}<option value={v}>{L(`useCases.${v}`)}</option>{/each}
          </select>
          {#if errors.useCase}<span class="err" role="alert">{errors.useCase}</span>{/if}
        </div>
        <div class="field">
          <label for="pilot-team">{L('teamSize')}</label>
          <select id="pilot-team" bind:value={data.teamSize} aria-required="true" aria-invalid={errors.teamSize ? 'true' : 'false'}>
            <option value="">{L('choose')}</option>
            {#each TEAM_SIZES as v}<option value={v}>{v}</option>{/each}
          </select>
          {#if errors.teamSize}<span class="err" role="alert">{errors.teamSize}</span>{/if}
        </div>
        <div class="field">
          <label for="pilot-start">{L('start')}</label>
          <select id="pilot-start" bind:value={data.start} aria-required="true" aria-invalid={errors.start ? 'true' : 'false'}>
            <option value="">{L('choose')}</option>
            {#each STARTS as v}<option value={v}>{L(`starts.${v}`)}</option>{/each}
          </select>
          {#if errors.start}<span class="err" role="alert">{errors.start}</span>{/if}
        </div>
      </div>
      <div class="field">
        <label for="pilot-note">{L('note')}</label>
        <textarea id="pilot-note" rows="3" bind:value={data.note}></textarea>
      </div>

      <!-- Honeypot: off-screen, not focusable, hidden from assistive tech. -->
      <div class="hp" aria-hidden="true">
        <label>Website <input type="text" name="website" tabindex="-1" autocomplete="off" bind:value={data.website} /></label>
      </div>

      <label class="gdpr">
        <input type="checkbox" bind:checked={gdprConsent} aria-required="true" aria-invalid={gdprError ? 'true' : 'false'} />
        <span>{t('legal.gdprConsent.label', lang)}</span>
      </label>
      {#if gdprError}<span class="err" role="alert">{gdprError}</span>{/if}

      <button type="submit" class="pilot-submit" disabled={isSubmitting}>
        {isSubmitting ? L('sending') : L('send')}
      </button>
    </form>
  {/if}
</section>

<style>
  .pilot { margin: 2.5rem 0; padding: 1.75rem 1.5rem; border: 1px solid var(--color-border, #e5e7eb); border-radius: 12px; }
  .pilot-title { margin: 0 0 .5rem; }
  .pilot-intro { margin: 0 0 1.25rem; opacity: .85; }
  .pilot-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
  .field { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; }
  input[type='text'], input[type='email'], select, textarea { padding: .6rem .75rem; border: 1px solid var(--color-border, #cbd5e1); border-radius: 8px; font: inherit; background: inherit; color: inherit; }
  [aria-invalid='true'] { border-color: #dc2626; }
  .err, .pilot-error { color: #dc2626; font-size: .875rem; }
  .pilot-success { padding: 1rem; border-radius: 8px; background: rgba(16,185,129,.12); }
  .gdpr { display: flex; gap: .5rem; align-items: flex-start; font-size: .875rem; margin-bottom: .5rem; }
  .hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
  .pilot-submit { margin-top: 1rem; padding: .75rem 1.5rem; border: 0; border-radius: 8px; background: var(--card-accent, var(--color-primary)); color: #fff; font-weight: 600; cursor: pointer; }
  .pilot-submit:disabled { opacity: .6; cursor: not-allowed; }
</style>
