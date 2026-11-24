/**
 * Project brief builder — pure logic behind `BriefBuilder.svelte`.
 * Turns the wizard answers into a structured plain-text brief. No DOM, no Svelte.
 */

export type BriefStepId = 'goal' | 'process' | 'data' | 'integrations' | 'timeline' | 'budget';

export type BriefStep = {
  id: BriefStepId;
  kind: 'single' | 'multi' | 'text';
  /** Stable slugs; labels live in i18n under `brief.steps.<id>.options.<slug>`. */
  options: string[];
  required: boolean;
};

export type BriefAnswers = {
  goal: string;
  process: string;
  data: string[];
  integrations: string[];
  timeline: string;
  budget: string;
};

export const MAX_TEXT_LENGTH = 1000;

export const BRIEF_STEPS: BriefStep[] = [
  { id: 'goal', kind: 'single', required: true, options: ['agent', 'automation', 'chatbot', 'integration', 'unsure'] },
  { id: 'process', kind: 'text', required: false, options: [] },
  { id: 'data', kind: 'multi', required: true, options: ['documents', 'database', 'crm', 'email', 'none'] },
  { id: 'integrations', kind: 'multi', required: false, options: ['crm', 'erp', 'email', 'messengers', 'custom'] },
  { id: 'timeline', kind: 'single', required: true, options: ['asap', 'quarter', 'halfYear', 'flexible'] },
  { id: 'budget', kind: 'single', required: true, options: ['under5k', '5to15k', '15to40k', 'over40k', 'unknown'] }
];

export function emptyBrief(goal = ''): BriefAnswers {
  const valid = BRIEF_STEPS[0].options.includes(goal) ? goal : '';
  return { goal: valid, process: '', data: [], integrations: [], timeline: '', budget: '' };
}

export function isStepComplete(id: BriefStepId, a: BriefAnswers): boolean {
  const step = BRIEF_STEPS.find((s) => s.id === id);
  if (!step || !step.required) return true;
  const v = a[id];
  return Array.isArray(v) ? v.length > 0 : v.trim() !== '';
}

export function toggleOption(list: string[], option: string): string[] {
  return list.includes(option) ? list.filter((o) => o !== option) : [...list, option];
}

export function buildBriefText(a: BriefAnswers, tr: (key: string) => string): string {
  const opt = (id: BriefStepId, slug: string) => tr(`brief.steps.${id}.options.${slug}`);
  const lines: string[] = [tr('brief.text.heading'), ''];
  const add = (id: BriefStepId, value: string) => {
    if (value) lines.push(`${tr(`brief.steps.${id}.label`)}: ${value}`);
  };
  add('goal', a.goal ? opt('goal', a.goal) : '');
  add('process', a.process.trim().slice(0, MAX_TEXT_LENGTH));
  add('data', a.data.map((s) => opt('data', s)).join(', '));
  add('integrations', a.integrations.map((s) => opt('integrations', s)).join(', '));
  add('timeline', a.timeline ? opt('timeline', a.timeline) : '');
  add('budget', a.budget ? opt('budget', a.budget) : '');
  return lines.join('\n');
}
