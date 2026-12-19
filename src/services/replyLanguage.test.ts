import { describe, it, expect } from 'vitest';
import { normalizeReplyLanguage, replyLanguageTag, replyLanguageParams } from './replyLanguage';

describe('replyLanguage', () => {
  it('normalizes unknown values to the fallback', () => {
    expect(normalizeReplyLanguage('de', 'en')).toBe('en');
    expect(normalizeReplyLanguage('ru', 'en')).toBe('ru');
  });
  it('builds tag and params', () => {
    expect(replyLanguageTag('ru')).toBe('[RU]');
    expect(replyLanguageParams('pl')).toEqual({
      reply_language: 'pl',
      reply_language_name: 'Polski',
      subject_tag: '[PL]'
    });
  });
});
