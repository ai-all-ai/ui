<div align="center">
  <img src="https://raw.githubusercontent.com/ai-all-ai/ui/main/brand/ai-all.svg" width="190" alt="AI.ALL" />
  <p><img src="https://raw.githubusercontent.com/ai-all-ai/ui/main/brand/ui.svg" width="56" alt="" /></p>
  <h1>AI.ALL UI</h1>
  <p><strong>A standalone Vue design system and Media Engine, with an optional Nuxt integration.</strong></p>
  <p>
    <a href="https://www.npmjs.com/package/@ai.all/ui"><img src="https://img.shields.io/npm/v/@ai.all/ui?label=npm%20latest" alt="npm latest" /></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/node/v/@ai.all/ui?label=Node.js" alt="Node.js version" /></a>
    <a href="https://github.com/ai-all-ai/ui/actions/workflows/ci.yml"><img src="https://github.com/ai-all-ai/ui/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license" /></a>
  </p>
</div>

```bash
npm install @ai.all/ui
npx ui init
```

**Documentation:** [Site setup](docs/SITE-SETUP.md) · [Source gallery](docs/GALLERY.md) · [CSS conventions](docs/CSS-CONVENTIONS.md) · [Ecosystem](docs/ECOSYSTEM.md) · [Agent rules](ALL.md)

---

## Install

<!-- install:begin -->
Requires Node.js 18 or newer. Run the commands in the root folder of your project.

**macOS** (Terminal):

```bash
brew install node                 # once, only if Node.js is missing
npm install @ai.all/ui
npx ui init
```

**Windows** (PowerShell):

```powershell
winget install OpenJS.NodeJS.LTS  # once, only if Node.js is missing; then open a new window
npm install @ai.all/ui
npx ui init
```

If PowerShell says that running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or type `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

On macOS the `ui` command is also available outside a project through Homebrew: `brew install ai-all-ai/tap/ui`.
<!-- install:end -->

## Overview

`@ai.all/ui` is an autonomous design system and pattern catalog. It works stand-alone or alongside AI.ALL and DS7.

- **Monochrome Slate Core:** Clean black-and-white visual baseline out of the box. Zero domain-specific colors.
- **Tokens-First:** Every component consumes semantic CSS custom properties (`--color-ink`, `--color-paper`, `--color-brand`, `--color-line`).
- **Brand Overlay Architecture:** A project changes only 5–7 brand variables in `theme.css` to recolor the entire UI.
- **Base Elements:** `tokens/base.css` styles plain HTML tags (headings, lists, tables, forms, code, quotes) with tokens only.
- **Light and Dark Surfaces:** `--color-inverse-*` tokens and the `-on-dark` modifier for dark bands and footers.
- **Living Brandbook:** `/ui` page with three tabs (Base, Components, Tools), stable pattern IDs (`BTN-01`, `MODAL-01`) and copy buttons for every variable, value, ID, name, description, class and snippet.
- **Autonomous Quality Gates:** Built-in zero-dependency validator (`npx @ai.all/ui check`) enforcing token discipline, modifier naming, and component anatomy.

---

## Integrations

Site setup, theme and the recommended configuration: [docs/SITE-SETUP.md](docs/SITE-SETUP.md).

<!-- ecosystem:begin -->
### Product boundaries

| Product | npm `latest` | GitHub release | Responsibility |
| --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/aiall?label=latest)](https://www.npmjs.com/package/@ai.all/aiall) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/aiall?label=release)](https://github.com/ai-all-ai/aiall/releases) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds7?label=latest)](https://www.npmjs.com/package/@ai.all/ds7) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds7?label=release)](https://github.com/ai-all-ai/ds7/releases) | Framework-independent web standards, architecture guidance, templates, and quality checks. |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ui?label=latest)](https://www.npmjs.com/package/@ai.all/ui) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ui?label=release)](https://github.com/ai-all-ai/ui/releases) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds?label=latest)](https://www.npmjs.com/package/@ai.all/ds) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds?label=release)](https://github.com/ai-all-ai/ds/releases) | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. |

See [ecosystem boundaries, dependencies, compatibility and verified versions](docs/ECOSYSTEM.md).
<!-- ecosystem:end -->

### Technology catalog

DS7 owns the rules, DS builds and optimises static output, and UI owns what is listed here. Each zone has a permanent ID in the [DS7 technology catalog](https://github.com/ai-all-ai/ds7/blob/main/01-architecture/TECHNOLOGY-PROFILES.md), with its limits and alternatives.

| ID | What UI owns | Notes |
| --- | --- | --- |
| `UI-CONTRACT-01` | Public components, design tokens, themes, selectors and the media APIs | Build transforms such as DS class mangling must preserve this public contract by default. |
| `MEDIA-OPTIMIZE-01` | Source image processing in the development [gallery](docs/GALLERY.md): trim, flat-background removal and recompression of PNG, JPEG, WebP and AVIF | Needs the optional `sharp` peer. SVG optimisation is not implemented yet (SVG files are skipped). DS has no image engine. |
| `MEDIA-SVG-01` | Target SVG optimization home (proposed) | Follows the DS7 [S.C.A.L.E. SVG specification](https://github.com/ai-all-ai/ds7/blob/main/03-performance-web-vitals/SVG-OPTIMIZATION.md) (`svgo` as an optional peer). Not implemented yet. |

### Nuxt 4

Run `npm install @ai.all/ui` and `npx ui init` in the project. Start Nuxt and open
`/ui`. The local module entry in `modules/aiall-ui.mjs` loads the package module
without editing `nuxt.config`. The module registers compiled ESM components from the package. Its default CSS
mode loads the small foundation sheet once and attaches scoped CSS to the used
components. Put project tokens and theme rules in `app/assets/css/theme.css`
and import it from `main.css`. The kit's foundation lives in the
`aiall-ui-foundation` cascade layer. A later project layer or unlayered
project styles override the fallback tokens and HTML styles. Older
`theme-base.css` and `base.css` project files can remain in the CSS entry during
migration.

Use `<UiButton />` directly. A matching component under `app/components/ui/`
takes precedence. Use `npx ui add UiButton` to start an override. For a custom
Nuxt source or modules directory, add `'@ai.all/ui/nuxt'` to the existing
`modules` array and use that source directory for styles and overrides.

The managed `/ui` route and developer overlay are enabled in development. The
default production build excludes both. A custom project-owned `/ui` page
remains available. Enable the tools you need when building a staging or internal
site:

```ts
export default defineNuxtConfig({
  modules: ['@ai.all/ui/nuxt'],
  aiallUi: { brandbook: true, devTools: true },
  runtimeConfig: { public: { uiDevTools: 'off' } },
});
```

Use one module entry, either `modules/aiall-ui.mjs` from init or the config
entry above. Use `aiallUi.css: 'bundle'` for a single minified foundation and
component sheet. `css: false` skips automatic global CSS and leaves scoped
component styles attached. Remove older manual imports of the package's
`tokens/*.css` from project CSS when using the module foundation. Legacy raw
SFC imports remain supported. Use one delivery path for each component.

Vue 3.5 or newer is a required peer for component exports. Nuxt 4 is an optional
peer used only by the Nuxt module; `sharp` is optional and is needed only for
media operations that process raster images.

### Vue 3 with Vite or Node SSR

Vue 3.5+ is a peer dependency. The ESM exports compile templates ahead of time
and leave Vue external. Choose one CSS strategy:

| Strategy          | Component import                                               | Global CSS                                                                                        |
| ----------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Modular (Vite)    | `import UiButton from '@ai.all/ui/styled/UiButton'`            | Import `@ai.all/ui/styles/foundation.css` once                                                    |
| Combined          | `import { UiButton } from '@ai.all/ui'`                        | Import `@ai.all/ui/styles.css` once                                                               |
| Manual / Node SSR | `import UiButton from '@ai.all/ui/components/UiButton'`        | Serve `styles/foundation.css` and individual `styles/UiButton.css` through the app's CSS pipeline |
| Legacy Vue SFC    | `import UiButton from '@ai.all/ui/components/ui/UiButton.vue'` | Import the foundation once                                                                        |

The JS-only exports can run in Node with `vue/server-renderer`. The styled
subpaths import CSS and belong in a bundler pipeline. Vite SSR consumers using
those subpaths should set `ssr.noExternal: ['@ai.all/ui']`.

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

### AI.ALL and DS7

UI has no runtime dependency on AI.ALL or DS7. If `.ai/aiall.json` exists with a
`packs` array, `npx ui init` registers the optional UI pack. DS7's current Nuxt
initializer uses UI for its components, styles and Brandbook. Run `npx aiall
sync` and `npx aiall check` after initialization or migration.

---

## Quality checks

`@ai.all/ui` contains its own multi-gate validator:

| Gate                          | Check                      | Rule                                                                                                                                     |
| ----------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Gate 1: Token Contract**    | `tokens/theme-base.css`    | Verifies required semantic variables are declared (`--color-paper`, `--color-ink`, `--color-brand`, etc.).                               |
| **Gate 1b: Known Tokens**     | Components in `<style>`    | Every `var(--x)` without a fallback is declared in the theme CSS files or in the component itself.                                       |
| **Gate 2: Token Discipline**  | Components in `<style>`    | Forbids raw `#hex` or `rgb()` literals in components; enforces `var(--color-*)`.                                                         |
| **Gate 3: Modifier Naming**   | Class attributes           | Enforces separate dash-prefixed modifiers (`.-modifier`), forbids compound anti-patterns (`.btn-big`) and BEM elements (`.card__title`). |
| **Gate 4: Component Anatomy** | Vue Single File Components | Requires `<template>`, `<script setup lang="ts">`, and forbids `!important`.                                                             |

Run quality gates:

```bash
npx @ai.all/ui check
npx @ai.all/ui check --strict # Fails with exit code 1 on violations
```

---

## Commands

| Command                          | Description                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| `npx @ai.all/ui init`            | Scaffolds the Nuxt integration, override styles, Brandbook entry, and AI-ALL pack. |
| `npx @ai.all/ui check`           | Runs all UI quality gates.                                                         |
| `npx @ai.all/ui check --strict`  | Runs quality gates in CI mode (exit code 1 on issue).                              |
| `npx @ai.all/ui list`            | Lists all available components in the catalog.                                     |
| `npx @ai.all/ui add <Component>` | Copies a component from catalog to `app/components/ui/`.                           |
| `npx ui status`                  | Shows the installed and recorded versions plus file decisions.                     |
| `npx ui diff`                    | Shows local files alongside the installed version’s scaffold.                      |
| `npx ui update [--dry-run]`      | Plans or applies safe scaffold updates.                                            |
| `npx ui rollback [--dry-run]`    | Plans or restores the most recent scaffold transaction.                            |
| `npx @ai.all/ui --version`       | Prints current package version.                                                    |

An unknown command prints this list and exits with code 1.

### Updating a project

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

---

## Components

Every component is self-contained: it uses only the tokens above, takes its texts as props and imports nothing from a project.

An ordinary `<UiButton>` renders `.btn`. Add `variant="primary"` or
`variant="secondary"` for a different role. Use `bright` or `light` for the theme’s named appearance variants, and `size="small"` or `size="big"` for
a different size. The default color and states read `--ui-button-background`,
`--ui-button-color`, `--ui-button-hover-background` and `--ui-button-hover-color`.
The primary variant reads its corresponding `--ui-button-primary-*` tokens.
Passing `href` renders an anchor with the same button appearance. `variant="link"`
renders a compact text-link appearance on a native button when no `href` is
provided. `variant="transparent"` keeps the button size and padding without a
resting fill; its text and hover colors use `--ui-button-transparent-*` tokens.

Buttons, single-line fields and selects share `--control-height`,
`--control-height-small` and `--control-height-big` (44, 36 and 52 px by default).
Set those heights once in the theme to size the controls together. The button
has separate horizontal padding and font tokens for each size. Square buttons
use the same height for their width.

`UiField`, `UiSelect`, `UiCheckbox` and `UiSwitch` take `name` and `disabled`; the
name goes to the native control, so they work in a plain HTML form and `FormData`.

- **Atoms:** `UiIcon`, `UiButton` (primary, secondary, bright, light, outline, ghost, transparent, link; small, medium, big; square, block, loading; `on-dark`), `UiTag`, `UiCopyButton`, `UiCheckbox`, `UiSwitch`, `UiImg`, `UiMedia`
- **Molecules:** `UiField`, `UiSelect`, `UiChips` (pill, soft, segment, tile; small, medium; `on-dark`), `UiAlert`, `UiSpecs`, `UiPriceBox`, `UiStepper`, `UiTimeline`, `UiSliderNav` (dots, numbered, arrows; small; `on-dark`), `UiCounter` (− / +), `UiTabs`, `UiBreadcrumb`, `UiAccordion` (card, plain, accent; one open at a time)
- **Organisms:** `UiCardGrid`, `UiModal`, `UiLightbox`
- **Tools:** `UiDevTools` (layout grid, baseline rhythm, outlines, viewport size and a visual a11y/SEO check, in development)

## Development

```bash
npm install
npm run dev   # http://localhost:4700/ui
```

The dev page renders `templates/ui.vue`, the same package Brandbook that the Nuxt integration renders.

`npm run build` generates ESM, CSS and declarations into `dist/`. `npm pack`
runs the build automatically. `npm run verify` installs the packed archive in
clean consumers and checks Nuxt SSR, Vue/Vite, TypeScript and lazy loading.
Run `npx playwright install chromium` before local browser verification. The
release workflow runs the same check before publishing the version in the Git tag.
For a local Lighthouse and asset-size record, run
`npm run benchmark -- <url> <output.json>`; see [`scripts/benchmark.mjs`](scripts/benchmark.mjs).

---

## Developer tools

Put `<UiDevTools />` once in `app.vue` or the default layout: the tools then work on every page of the site. The `/ui` brandbook has a **Dev tools** tab with a switch for each, and the top bar has the grid and the detail level.

- **Layout grid** (`Alt` + `G`, or the red Grid button): 12 / 16 / 24 columns inside `--content-width`, `--grid-gutter` between them, a dashed line one base step outside (`--grid-edge`).
- **Baseline rhythm** (`Alt` + `R`): horizontal lines every `--rhythm-step` to check vertical spacing.
- **Outlines** (`Alt` + `O`): a thin outline on every element.
- **Viewport size** (`Alt` + `S`): width × height and the breakpoint in a corner badge.
- **Visual check** (`Alt` + `A`): marks in red, with the reason on hover, what the visible page misses: image alt and size, names of links and buttons, field labels, heading order, one h1, duplicate ids, title and description length, canonical (unless noindex), `lang`. Click an item in the list to scroll to it. It is a quick check while building; CI audits stay the source of truth.
- **Site setting** in `nuxt.config.ts`:

  ```ts
  runtimeConfig: {
    public: {
      uiDevTools: 'dev';
    }
  } // 'dev' | 'always' | 'off'
  ```

  `dev` (default) shows the tools in development only. Set `aiallUi.devTools: true` when building production with overlays available. In that build, switch between `always` and `off` without rebuilding with `NUXT_PUBLIC_UI_DEV_TOOLS=always|dev|off`. The choices are remembered in `localStorage` (`ui-dev-tools`).

| Shortcut                      | Where                           | Does                                             |
| ----------------------------- | ------------------------------- | ------------------------------------------------ |
| `Alt` + `G`                   | any page with `UiDevTools`      | Steps the grid 12 → 16 → 24 → off                |
| `Alt` + `R` / `O` / `S` / `A` | any page with `UiDevTools`      | Rhythm / outlines / viewport size / visual check |
| `Esc`                         | modal, lightbox, brandbook menu | Closes it                                        |
| `+` / `-` / `0`               | lightbox                        | Zoom in / out / fit                              |
| `Tab` / `Shift` + `Tab`       | everywhere                      | Moves focus; a 2 px ring shows where it is       |

## Adding project brandbook sections

To add a project section, import `@ai.all/ui/templates/ui.vue` in the project's
`app/pages/ui.vue`. Pass an array of `{ id, name }` as `sections` and supply a
named slot for each ID. The sections appear in **Components** under the **Site**
filter, and `?tab=<id>` links straight to one. Use lowercase, dash-separated IDs
other than the package's own: `foundations`, `components`, `tools`, and the former
tabs `elements`, `tokens`, `component-theme` and `catalog`.

To show the site's version of a package component next to the original, add a slot
named after the card's ID (`#BTN-01`) or after the component (`#UiBreadcrumb`, shown
on the first card of that component). A slot that fails to render shows its error in
place and leaves the rest of the page working. Keep the wrapper and slot content in
the project so updating the package also updates the built-in tabs.

## Source gallery

A development-only tool at `/ui/ds` for browsing and processing a site's local source images. It does not read from `public/` or replace the site's production image pipeline.

**Turn it on** in the site's `nuxt.config.ts` (or in the ui app, as this repository does):

```ts
aiallUi: { gallery: { folder: 'ds', git: 'ignore' } }
```

The gallery reads only the configured local source folder. Processing requires the optional `sharp` peer; files are changed only after an explicit apply, move, or delete action. See the [gallery guide](docs/GALLERY.md) for configuration, safety behavior, and limitations.

## License

MIT. Author: Igor Orlov.
