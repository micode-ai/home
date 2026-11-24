import { render } from 'svelte/server';
import DreamingLogApp from '../../src/DreamingLogApp.svelte';
import { languageStore, type Language } from '../../src/stores/languageStore';

export function renderPage(lang: Language = 'pl') {
  languageStore.set(lang);
  return render(DreamingLogApp, { props: {} });
}
