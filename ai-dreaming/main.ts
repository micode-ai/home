import { hydrate } from 'svelte';
import DreamingLogApp from '../src/DreamingLogApp.svelte';
import '../src/app.css';

hydrate(DreamingLogApp, { target: document.getElementById('app')! });
