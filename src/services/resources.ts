import type { Language } from '../stores/languageStore';
import { track } from './tracking';
import resources from '../data/resources.json';

export interface Resource {
  id: string;
  format: string;
}

export const RESOURCES: Resource[] = resources.map(({ id, format }) => ({ id, format }));

/** Public URL of a resource file; one file per language, ungated. */
export function resourcePath(id: string, lang: Language, format = 'md'): string {
  return `/downloads/resources/${id}-${lang}.${format}`;
}

/** Fires `resource_download`; a no-op without analytics consent (see tracking.ts). */
export function trackResourceDownload(id: string, lang: Language): void {
  track('resource_download', { resource_id: id, resource_language: lang });
}
