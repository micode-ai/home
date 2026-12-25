import { hydrate } from 'svelte';
import PartnersApp from '../src/PartnersApp.svelte';
import '../src/app.css';

hydrate(PartnersApp, { target: document.getElementById('app')! });
