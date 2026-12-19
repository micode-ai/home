import { hydrate } from 'svelte';
import ResourcesApp from '../src/ResourcesApp.svelte';
import '../src/app.css';

hydrate(ResourcesApp, { target: document.getElementById('app')! });
