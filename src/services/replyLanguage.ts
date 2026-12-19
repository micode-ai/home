import type { Language } from '../stores/languageStore';

export const REPLY_LANGUAGES: readonly Language[] = ['pl', 'en', 'ru'];

/** Endonyms — each language is named in itself, independent of the UI locale. */
export const REPLY_LANGUAGE_NAMES: Record<Language, string> = {
  pl: 'Polski',
  en: 'English',
  ru: 'Русский'
};

export function isReplyLanguage(value: unknown): value is Language {
  return value === 'pl' || value === 'en' || value === 'ru';
}

/** Falls back to the site locale for anything unrecognised. */
export function normalizeReplyLanguage(value: unknown, fallback: Language): Language {
  return isReplyLanguage(value) ? value : fallback;
}

/** Subject tag for the founder's notification email, e.g. "[RU]". */
export function replyLanguageTag(lang: Language): string {
  return `[${lang.toUpperCase()}]`;
}

/** EmailJS template params for the chosen reply language. */
export function replyLanguageParams(lang: Language) {
  return {
    reply_language: lang,
    reply_language_name: REPLY_LANGUAGE_NAMES[lang],
    subject_tag: replyLanguageTag(lang)
  };
}
