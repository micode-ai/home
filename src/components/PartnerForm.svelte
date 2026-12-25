<script lang="ts">
  import emailjs from '@emailjs/browser';
  import { t } from '../services/i18n';
  import { track, trackConversion } from '../services/tracking';
  import type { Language } from '../stores/languageStore';
  import {
    MODEL_CHOICES, emptyPartner, validatePartner, isHoneypotTripped, buildPartnerMessage,
    type PartnerData
  } from '../services/partnerInquiry';
  import { replyLanguageParams } from '../services/replyLanguage';

  let { lang }: { lang: Language } = $props();

  const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  let data = $state<PartnerData>(emptyPartner());
  let errors = $state<Partial<Record<keyof PartnerData, string>>>({});
  let gdprConsent = $state(false);
  let gdprError = $state('');
  let isSubmitting = $state(false);
  let isSubmitted = $state(false);
  let submitError = $state(false);
  let started = false;

  const L = (key: string) => t(`partners.form.${key}`, lang);

  function handleStart() {
    if (started) return;
    started = true;
    track('form_start', { form: 'partner' });
  }

  async function handleSubmit(event: Event) {
    event.preventDefault();
    errors = validatePartner(data, {
      nameRequired: t('contact.errors.nameRequired', lang),
      emailRequired: t('contact.errors.emailRequired', lang),
      emailInvalid: t('contact.errors.emailInvalid', lang),
      required: L('errors.required'),
      choiceRequired: L('errors.choiceRequired')
    });
    gdprError = gdprConsent ? '' : t('legal.gdprConsent.required', lang);

    if (Object.keys(errors).length > 0 || !gdprConsent) {
      track('form_error', { form: 'partner', reason: 'validation' });
      return;
    }

    // Bots fill the hidden field: pretend success, send nothing, track nothing.
    if (isHoneypotTripped(data)) {
      isSubmitted = true;
      return;
    }

    isSubmitting = true;
    submitError = false;
    const model = data.model;
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: data.name,
          from_email: data.email,
          message: buildPartnerMessage(data, {
            heading: L('messageHeading'),
            company: L('company'),
            model: L('model'),
            clientTypes: L('clientTypes'),
            projectExample: L('projectExample')
          }),
          partner_company: data.company,
          partner_model: model,
          ...replyLanguageParams(lang)
        },
        EMAILJS_PUBLIC_KEY
      );
      isSubmitted = true;
      data = emptyPartner();
      gdprConsent = false;
      trackConversion('generate_lead', { form: 'partner', method: 'form', item_id: model });
    } catch (err) {
      console.error('EmailJS error:', err);
      submitError = true;
      track('form_error', { form: 'partner', reason: 'send_failed' });
    } finally {
      isSubmitting = false;
    }
  }
</script>

<section class="pilot" id="partner-form" aria-labelledby="partner-form-title">
  <h2 id="partner-form-title" class="pilot-title">{L('title')}</h2>
  <p class="pilot-intro">{L('intro')}</p>

  {#if isSubmitted}
    <div class="pilot-success" role="status">{L('success')}</div>
  {:else}
    {#if submitError}
      <div class="pilot-error" role="alert">{t('contact.errors.submitFailed', lang)}</div>
    {/if}
    <form onsubmit={handleSubmit} oninput={handleStart} novalidate aria-labelledby="partner-form-title">
      <div class="pilot-grid">
        <div class="field">
          <label for="partner-name">{t('contact.name', lang)}</label>
          <input id="partner-name" type="text" autocomplete="name" bind:value={data.name}
            aria-required="true" aria-invalid={errors.name ? 'true' : 'false'} />
          {#if errors.name}<span class="err" role="alert">{errors.name}</span>{/if}
        </div>
        <div class="field">
          <label for="partner-email">{t('contact.email', lang)}</label>
          <input id="partner-email" type="email" autocomplete="email" bind:value={data.email}
            aria-required="true" aria-invalid={errors.email ? 'true' : 'false'} />
          {#if errors.email}<span class="err" role="alert">{errors.email}</span>{/if}
        </div>
        <div class="field">
          <label for="partner-company">{L('company')}</label>
          <input id="partner-company" type="text" autocomplete="organization" bind:value={data.company}
            aria-required="true" aria-invalid={errors.company ? 'true' : 'false'} />
          {#if errors.company}<span class="err" role="alert">{errors.company}</span>{/if}
        </div>
        <div class="field">
          <label for="partner-model">{L('model')}</label>
          <select id="partner-model" bind:value={data.model} aria-required="true" aria-invalid={errors.model ? 'true' : 'false'}>
            <option value="">{L('choose')}</option>
            {#each MODEL_CHOICES as v}<option value={v}>{L(`models.${v}`)}</option>{/each}
          </select>
          {#if errors.model}<span class="err" role="alert">{errors.model}</span>{/if}
        </div>
      </div>
      <div class="field">
        <label for="partner-clientTypes">{L('clientTypes')}</label>
        <textarea id="partner-clientTypes" rows="3" bind:value={data.clientTypes} aria-required="true" aria-invalid={errors.clientTypes ? 'true' : 'false'}></textarea>
        {#if errors.clientTypes}<span class="err" role="alert">{errors.clientTypes}</span>{/if}
      </div>
      <div class="field">
        <label for="partner-projectExample">{L('projectExample')}</label>
        <textarea id="partner-projectExample" rows="3" bind:value={data.projectExample} aria-required="true" aria-invalid={errors.projectExample ? 'true' : 'false'}></textarea>
        {#if errors.projectExample}<span class="err" role="alert">{errors.projectExample}</span>{/if}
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
  .pilot { margin: 2.5rem 0 0; scroll-margin-top: 5rem; color: var(--color-text-primary, #1e293b); padding: 1.75rem 1.5rem; border: 1px solid var(--color-border, #e5e7eb); border-radius: 12px; }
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
  .pilot-submit { margin-top: 1rem; padding: .75rem 1.5rem; border: 0; border-radius: 8px; background: var(--color-accent-dark, #ea580c); color: #fff; font-weight: 600; cursor: pointer; }
  .pilot-submit:disabled { opacity: .6; cursor: not-allowed; }
</style>
