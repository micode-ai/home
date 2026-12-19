import { render } from 'svelte/server';
import ResourcesApp from '../../src/ResourcesApp.svelte';
import { languageStore, type Language } from '../../src/stores/languageStore';

export function renderPage(lang: Language = 'pl') {
  languageStore.set(lang);
  return render(ResourcesApp, { props: {} });
}
