# Site setup

This guide is for a real site: what to install, what to import, how to set the theme, and how to keep the page small.

## Install

```bash
npm install @ai.all/ui
```

The package works with Nuxt 4 and with Vue 3 on Vite or Node SSR. Use one of the two setups below, not both.

## Nuxt

Add the module and nothing else:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@ai.all/ui/nuxt'],
  aiallUi: {
    brandbook: 'dev', // the /ui page: 'dev' (default), true or false
    devTools: 'dev', // layout grid, rhythm, outlines, visual check: 'dev' (default), true or false
    css: true, // the foundation and component styles: true (default), 'bundle' or false
    gallery: true, // dev-only source gallery at /ui/ds: true (default) or false; or { folder: 'ds', git: 'ignore' }
  },
});
```

What the module does:

- Registers the components, so `<UiButton>` works in any page without an import.
- Loads the foundation tokens and base element styles once, in the `aiall-ui-foundation` cascade layer. A later layer or unlayered project CSS overrides them.
- Adds the `/ui` [Brandbook](BRANDBOOK.md) and the developer tools in development only. A `/ui` page of the site's own is kept. For a staging or internal site, set `brandbook: true` and `devTools: true`.
- Adds the [source gallery](GALLERY.md) on the development server only.

`npx ui init` does the same through `modules/aiall-ui.mjs`, without editing `nuxt.config.ts`, and in a new project sets `css: 'bundle'`. Use one of the two entries, not both. With a custom source or modules directory, use the `modules` entry.

Values of `css`: `true` attaches the styles to the components a page uses; `'bundle'` loads one minified sheet; `false` leaves out the foundation and keeps the component styles.

**Which one to choose.** `'bundle'` for a site that adds its own classes to ui components. The package styles then always load before the site's, so a site rule of the same weight wins on every page and on every load:

```css
/* the same weight as the package's .btn.-big */
.btn.link-button.-glass {
  padding: 0;
}
```

With `true` the styles of a component come in a file of their own. A rule in `main.css` then loses to it, and a rule in a site component can win or lose depending on the page, so a button may shift while the page loads. `'bundle'` puts the whole kit on every page, about 9 KB gzipped, in one cached file.

An existing site keeps `true` until it sets `aiallUi: { css: 'bundle' }` itself. Compare its pages before and after: rules that used to lose start to work. Remove older manual imports of the package's `tokens/*.css` when the module loads the foundation.

A component in `app/components/ui/` replaces the package component of the same name. Start one with `npx ui add UiButton`. Inside another package component, such as the buttons of `UiConsent`, the package version stays.

## Vite or Node SSR

The ESM exports compile templates ahead of time and leave Vue external. Choose one CSS strategy:

| Strategy | Component import | Global CSS |
| --- | --- | --- |
| Modular (Vite) | `import UiButton from '@ai.all/ui/styled/UiButton'` | Import `@ai.all/ui/styles/foundation.css` once |
| Combined | `import { UiButton } from '@ai.all/ui'` | Import `@ai.all/ui/styles.css` once |
| Manual / Node SSR | `import UiButton from '@ai.all/ui/components/UiButton'` | Serve `styles/foundation.css` and individual `styles/UiButton.css` through the app's CSS pipeline |
| Legacy Vue SFC | `import UiButton from '@ai.all/ui/components/ui/UiButton.vue'` | Import the foundation once |

`styles.css` is the whole kit (about 9 KB gzipped). Start with it, measure, and split only if the page uses few components. In manual mode `UiConsent` also needs `UiButton.css` and `UiSwitch.css`, and `UiPriceBox` needs `UiEdgeMark.css`.

The JS-only exports run in Node with `vue/server-renderer`. The `styled` paths import CSS and need a bundler; a Vite SSR site that uses them sets `ssr.noExternal: ['@ai.all/ui']`.

## The theme

Tokens are CSS variables. The package ships the defaults in `tokens/theme-base.css`. A site changes them in its own `theme.css`, loaded after the package styles:

```css
/* theme.css */
:root {
  --color-brand: #0b5cad;
  --color-brand-hover: #094a8a;
  --radius-base: 6px;
  --content-width: 72rem;
}
```

Rules that keep the theme clean:

- Change a value in one place: colours, radii, spacing and widths are variables, never copied into components.
- `--radius-base` sets every corner. From 0 to 2px all corners get exactly that value, buttons, chips and round controls included: `0px` is a square site. Above 2px the corners scale (small 1×, medium 2×, large 4×) and pills and circles are fully round. Only the switch and the loading spinner stay round; they read `--radius-round`. A single step, such as `--radius-lg`, can still be set on its own.
- `--cols-2` to `--cols-8` are the width of that many of the 12 content columns, with the gutters between them. Use them for the parts of a block, so that every part starts on a column: `grid-template-columns: var(--cols-4) minmax(0, 1fr); column-gap: var(--grid-gutter)`. They count from the width of the block they are used in, so that block fills the content container.
- Use the component hooks (`--ui-button-*`, and similar hooks as they are added) only for one-off changes.
- Keep the page width in `--content-width`; the Brandbook and the gallery read the same value.
- Keep project tokens in `app/assets/css/theme.css` and import it from `main.css`. Older `theme-base.css` and `base.css` project files can stay in the CSS entry during a migration.

## Keep the page small

- Use one module entry and one CSS delivery mode; remove older manual imports of package tokens when the module foundation is enabled.
- In Vite, import only the components the page uses. Choose `styles.css` for simplicity or modular styles when the output measurement justifies it.
- Keep the Brandbook and developer overlays disabled in production unless the site explicitly needs them.
- Bundle size depends on the consumer's imports and build. Measure the generated site instead of relying on fixed package-size claims.

### Lazy loading and preload

Keep first-screen components synchronous so their HTML renders on the server.
Nuxt and Vite emit the module hints for the current route and entry graph.
Use `<LazyUiModal v-if="open" />` and `<LazyUiLightbox v-if="open" />` for
overlays that are closed initially. Warm a likely next interaction on hover or
keyboard focus if the Network trace justifies it:

```vue
<script setup>
import { defineAsyncComponent, ref } from 'vue';

const open = ref(false);
const loadLightbox = () => import('@ai.all/ui/styled/UiLightbox');
const Lightbox = defineAsyncComponent(loadLightbox);
const warmLightbox = () => {
  void loadLightbox().catch(() => {});
};
</script>

<template>
  <button @pointerenter="warmLightbox" @focus="warmLightbox" @click="open = true">
    Open image
  </button>
  <Lightbox v-if="open" :open="open" src="/photo.webp" alt="Product photo" @close="open = false" />
</template>
```

Preload a known LCP image or a critical self-hosted font at the application
level. Keep below-fold images lazy. Serve hashed production assets with
immutable caching and Brotli or gzip. For Nuxt/Nitro, `compressPublicAssets`
precompresses static assets. Enable compression for SSR HTML at the host or
reverse proxy. The package leaves the host's caching and compression settings
under project control.

## Check before you ship

```bash
npx ui check --strict
```

Run it in CI. [CSS conventions](CSS-CONVENTIONS.md#checks) lists what each gate checks.

## Updating

Install the desired npm version or tarball first, then run:

```bash
npx ui status
npx ui diff
npx ui update --dry-run
npx ui update
```

The package supplies the default styles, components and Brandbook. The update
command records the installed version and SHA-256 hashes of managed project files
in `ui/.manifest.json`. It preserves edited files, previously managed files you
deleted, and local component overrides. It recognizes the unmodified scaffolds
from 0.2.0-beta.0 and 0.2.0-beta.1. For a customized legacy Brandbook, use the new
package page as a reference when merging your edits. Customized legacy styles
are retained in full and can still override the current defaults.

`npx ui rollback` restores the last scaffold transaction and stops if a file was
edited since that transaction. It only restores project files. Use npm to change
the installed package version. Keep `ui/.transaction.json` and `ui/.lock` local
and out of version control. After interruption, check that the CLI has stopped
before removing a stale lock, then run `npx ui rollback` to restore the pending
transaction.

After an update from 0.4.0-beta, check your own CSS that targets `.cards` or `.tline`; the [changelog](../CHANGELOG.md) explains why under 1.0.0, Upgrade notes.

## AI.ALL and DS7

UI has no runtime dependency on either. If `.ai/aiall.json` exists with a `packs` array, `npx ui init` registers the optional UI pack; then run `npx aiall sync` and `npx aiall check`. The Nuxt initializer of DS7 uses UI for its components, styles and Brandbook.

## A slider that turns by itself

`useTurns` is the clock and `UiSliderNav` shows the controls. Anything that moves by itself for more than five seconds needs a pause button (WCAG 2.2.2), so use both.

```vue
<script setup lang="ts">
const slides = ['One', 'Two', 'Three'];
const now = ref(0);
const show = ref<HTMLElement | null>(null);
const { playing } = useTurns(now, () => slides.length, show, { seconds: 6 });
</script>

<template>
  <section ref="show" aria-label="Offers">
    <p>{{ slides[now] }}</p>
    <UiSliderNav v-model="now" v-model:playing="playing" :count="slides.length" />
  </section>
</template>
```

- It waits while the pointer or the focus is inside the block and while the browser tab is hidden; then the slide gets its full time again.
- A slide picked by hand stops it: a dot, an arrow, a swipe or any other change of `now`. **Play** starts it again.
- With `prefers-reduced-motion` it does not start by itself.
- A sideways swipe turns the slide. Pass `swipe: false` when the slider scrolls by itself.
- `pause-label` and `play-label` are the button's texts. Pass them in the language of the page.
- Nuxt imports `useTurns` automatically; a composable of the site with the same name wins. In Vite: `import { useTurns } from '@ai.all/ui/turns'`.

## Cookie consent

`UiConsent` is a bar at the bottom of the page. It asks once, stores the choice and reports it. It does not load or block anything: the site loads its optional scripts from the report. A site with no optional cookies or storage does not need it.

```vue
<!-- app.vue or the default layout; keep it first, so the keyboard reaches it before the page -->
<script setup lang="ts">
const settings = ref(false);
const loaded = new Set<string>();
const load = (id: string, src: string) => {
  if (loaded.has(id)) return;
  loaded.add(id);
  document.head.append(Object.assign(document.createElement('script'), { src, async: true }));
};
const onConsent = (choice: Record<string, unknown>) => {
  // a script that already runs cannot be stopped: delete its cookies and load the page without it
  if ([...loaded].some((id) => choice[id] !== true)) return location.reload();
  if (choice.analytics === true) load('analytics', 'https://example.com/analytics.js');
};
</script>

<template>
  <UiConsent
    v-model:open="settings"
    title="Cookies on this site"
    :version="1"
    :categories="[{ id: 'analytics', label: 'Analytics', text: 'Which pages are read.' }]"
    @consent="onConsent"
  >
    Optional cookies are used only if you allow them.
    <a href="/cookies">Cookie policy</a>
  </UiConsent>
  <NuxtPage />
  <footer>
    <button type="button" @click="settings = true">Cookie settings</button>
  </footer>
</template>
```

- **The choice** is in `localStorage` under `ui-consent` (`storage-key`): `{ "analytics": false, "v": 1, "at": "2026-12-25T09:00:00.000Z", "locale": "en" }`. `@consent` gives the same object after a choice and on every page load that has a stored one. `v`, `at` and `locale` are not available as category IDs.
- **Asking again:** raise `version` when categories, vendors or purposes change. `max-age-days` asks again after a period; without it a choice does not expire.
- **Rejecting** takes one click and looks the same as accepting. Every category starts off. Escape rejects on the first question; later it closes the settings and keeps the earlier choice.
- **Texts:** every label is a prop with an English default. Pass them in the language of the page: `accept-label`, `reject-label`, `settings-label`, `save-label`, `necessary-label` and `necessary-text`.
- **Tests:** the buttons carry `data-consent="reject"`, `settings`, `save` and `accept`.
- While the bar is visible, it sets `padding-bottom` and `scroll-padding-bottom` on `<html>`, so it does not hide the end of the page or a focused element. `--consent-z` (900) sets its layer.

The component gives the mechanism, not legal compliance. What to ask, which cookies are necessary and how long a choice lasts are decided for each site; DS7 `11-compliance/COMPLIANCE-RULES.md`, section 2, lists the rules.

## Checklist for a new site

1. `npm install @ai.all/ui`.
2. Add `modules: ['@ai.all/ui/nuxt']` (Nuxt) or import `styles.css` (Vite).
3. Put the brand values in `theme.css`.
4. If the site sets optional cookies, add `UiConsent` and load those scripts from its event.
5. Set `devTools` and `brandbook` for production as the site needs.
6. Run `npx ui check --strict` in CI.

## Breakpoints

The kit has one set of breakpoints for CSS and JavaScript, in `tokens/breakpoints.json`. [CSS conventions](CSS-CONVENTIONS.md#viewport-breakpoints) lists the values, their bands and the rule for adding one. A site does not need its own.

### Where JavaScript reads the breakpoints

Only `UiDevTools` reads a breakpoint in JavaScript: the viewport badge (`Alt` + `S`) names the band the page is in. It does this with `window.matchMedia('(max-width: 768px)')` for each value, so the label follows the same queries as the CSS. It does not read `window.innerWidth` to decide the band; the number of pixels is shown, the band comes from the query.

Use `matchMedia` in JavaScript only when the code must choose a different behaviour by width, such as loading a component on phones only. For layout, use CSS: media queries reflow the page with no JavaScript, and container queries (with `@container`) can adapt a block to its own width. No JavaScript library is needed to rearrange blocks.

When a site writes its own JavaScript for a breakpoint, it takes the number from `tokens/breakpoints.json` and creates the query the same way:

```js
const phone = matchMedia('(max-width: 480px)');
phone.addEventListener('change', (e) => console.log(e.matches));
```

### A site with its own breakpoint

Most sites need only the five shared values. When one page needs a different width (a fixed banner, a map that must stay two columns down to 600 px), follow this path:

1. Use the nearest shared value first. Changing the layout to 768 px is usually enough.
2. If a value is really needed, put the query in the site's own CSS layer (its `theme.css` or a file of its own), never in the ui package. Add a comment that says why.
3. Write the difference in the site's `ds7/local/CUSTOM-LAYER.md`, next to the other differences from the standard, so the next update keeps it visible.
4. Do not add the value to `tokens/breakpoints.json`. A value that more than one site needs is proposed to the ui package as a change: the shared source, the test and the docs move together.

This matches the DS7 convention: the standard stays as the package ships it, and the project's own layer lives in `ds7/local/`.
