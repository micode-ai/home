import { describe, it, expect } from 'vitest';
import { BRIEF_STEPS, emptyBrief, isStepComplete, toggleOption, buildBriefText, MAX_TEXT_LENGTH } from './projectBrief';

const tr = (k: string) => k;

describe('projectBrief', () => {
  it('has six steps in order', () => {
    expect(BRIEF_STEPS.map((s) => s.id)).toEqual(['goal', 'process', 'data', 'integrations', 'timeline', 'budget']);
  });

  it('emptyBrief accepts only known goals', () => {
    expect(emptyBrief('agent').goal).toBe('agent');
    expect(emptyBrief('bogus').goal).toBe('');
  });

  it('required steps need a value; optional ones are always complete', () => {
    const a = emptyBrief();
    expect(isStepComplete('goal', a)).toBe(false);
    expect(isStepComplete('process', a)).toBe(true);
    expect(isStepComplete('integrations', a)).toBe(true);
    expect(isStepComplete('data', a)).toBe(false);
    a.data = ['crm'];
    expect(isStepComplete('data', a)).toBe(true);
  });

  it('toggleOption is immutable', () => {
    const l = ['a'];
    expect(toggleOption(l, 'b')).toEqual(['a', 'b']);
    expect(toggleOption(l, 'a')).toEqual([]);
    expect(l).toEqual(['a']);
  });

  it('buildBriefText omits empty optional fields and caps free text', () => {
    const a = { ...emptyBrief('agent'), data: ['crm', 'email'], timeline: 'asap', budget: '5to15k' };
    const text = buildBriefText(a, tr);
    expect(text).toContain('brief.steps.goal.label: brief.steps.goal.options.agent');
    expect(text).toContain('brief.steps.data.options.crm, brief.steps.data.options.email');
    expect(text).not.toContain('brief.steps.process.label');
    expect(text).not.toContain('brief.steps.integrations.label');
    const long = buildBriefText({ ...a, process: 'x'.repeat(5000) }, tr);
    expect(long.split('\n').find((l) => l.startsWith('brief.steps.process.label'))!.length).toBe(
      'brief.steps.process.label: '.length + MAX_TEXT_LENGTH
    );
  });
});
