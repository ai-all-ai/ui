import { defineNuxtPlugin } from '#imports';
import blocks from '#build/aiall-ui-site.mjs';

// The Brandbook reads the site's own components from here; without the Nuxt module it shows the package alone.
export default defineNuxtPlugin(() => ({ provide: { aiallUiSite: blocks } }));
