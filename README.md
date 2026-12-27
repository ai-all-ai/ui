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

UI gives a Vue 3 or Nuxt 4 site its components, design tokens and a living style guide, the Brandbook. The base look is black, white and grey; a site recolours it with a few variables. UI does not build or optimise the site and needs neither AI.ALL nor DS7.

## Documentation map

| If you need to | Start with |
| --- | --- |
| Set up a site, its theme, cookie consent and updates | [Site setup](docs/SITE-SETUP.md) |
| Decide which optional parts a project needs | [Choose what you need](docs/SITE-SETUP.md#choose-what-you-need) |
| Use the Brandbook and the developer tools, or add your own sections | [Brandbook](docs/BRANDBOOK.md) |
| Browse and process source images during development | [Source gallery](docs/GALLERY.md) |
| Write or review component CSS | [CSS conventions](docs/CSS-CONVENTIONS.md) |
| Give an AI agent the rules for UI | [ALL.md](ALL.md) |
| See what changed and how to upgrade | [Changelog](CHANGELOG.md) |
| Check product boundaries and versions | [Ecosystem](docs/ECOSYSTEM.md) |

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

Vue 3.5 or newer is a required peer. Nuxt 4 is an optional peer, used only by the Nuxt module. `sharp` is an optional peer, needed only when the source gallery processes images.

## Quick start

**Nuxt 4:** `npx ui init` adds the module, the style files and the Brandbook page. Start the site and open `/ui`:

```bash
npx ui init
npx nuxt dev
```

Every component then works without an import, for example `<UiButton variant="primary">Send</UiButton>`.

**Vue 3 with Vite:** import the styles once and the components you use:

```ts
import '@ai.all/ui/styles.css';
import { UiButton } from '@ai.all/ui';
```

Put the brand values in the site's `theme.css`:

```css
:root {
  --color-brand: #0b5cad;
  --color-brand-hover: #094a8a;
}
```

The other CSS strategies, server rendering and lazy loading are in [Site setup](docs/SITE-SETUP.md).

## Commands

Run them in the root folder of the project. Where the package is not installed, use `npx @ai.all/ui` instead of `npx ui`.

| Command | Description |
| --- | --- |
| `npx ui init` | Scaffolds the Nuxt integration, override styles, Brandbook entry and AI.ALL pack. |
| `npx ui check` | Runs all UI quality gates. |
| `npx ui check --strict` | Runs quality gates in CI mode (exit code 1 on issue). |
| `npx ui list` | Lists all available components in the catalog. |
| `npx ui add COMPONENT` | Copies a component to `app/components/ui/`; ui parts it uses stay in the package. |
| `npx ui status` | Shows the installed and recorded versions plus file decisions. |
| `npx ui diff` | Shows local files alongside the installed version's scaffold. |
| `npx ui update [--dry-run]` | Plans or applies safe scaffold updates. |
| `npx ui rollback [--dry-run]` | Plans or restores the most recent scaffold transaction. |
| `npx ui --version` | Prints current package version. |

An unknown command prints this list and exits with code 1.

## Components

Every component is self-contained: it uses only UI tokens, takes its texts as props and imports nothing from a project.

An ordinary `<UiButton>` renders `.btn`. Add `variant="primary"` or
`variant="secondary"` for a different role. Use `bright` or `light` for the theme's named appearance variants, and `size="small"` or `size="big"` for
a different size. The default color and states read `--ui-button-background`,
`--ui-button-color`, `--ui-button-hover-background` and `--ui-button-hover-color`.
The primary variant reads its corresponding `--ui-button-primary-*` tokens.
Passing `href` renders an anchor with the same button appearance. `variant="link"`
renders a compact text-link appearance on a native button when no `href` is
provided. `variant="transparent"` keeps the button size and padding without a
resting fill; its text and hover colors use `--ui-button-transparent-*` tokens.

`shape="pill"` or `shape="rect"` sets the corners of one button in any colour, and
`--ui-button-radius` those of all. Another `variant` name is the site's own; see
[A button colour of the site](docs/SITE-SETUP.md#a-button-colour-of-the-site).

Buttons, single-line fields and selects share `--control-height`,
`--control-height-small` and `--control-height-big` (44, 36 and 52 px by default).
Set those heights once in the theme to size the controls together. The button
has separate horizontal padding and font tokens for each size. Square buttons
use the same height for their width.

`UiField`, `UiSelect`, `UiCheckbox` and `UiSwitch` take `name` and `disabled`; the
name goes to the native control, so they work in a plain HTML form and `FormData`.

- **Atoms:** `UiIcon`, `UiButton` (primary, secondary, bright, light, outline, ghost, transparent, link; small, medium, big; square, block, loading; pill or rect; `on-dark`), `UiTag`, `UiCopyButton`, `UiCheckbox`, `UiSwitch`, `UiImg`, `UiMedia` (with an optional caption), `UiEdgeMark` (the mark of a chosen block)
- **Molecules:** `UiField`, `UiSelect`, `UiChips` (pill, soft, segment, tile; small, medium; `on-dark`), `UiAlert`, `UiSpecs`, `UiPriceBox` (one box, or one of several plans with `selected`), `UiStepper`, `UiTimeline`, `UiSliderNav` (dots, numbered, arrows; small; `on-dark`; pause button, see [Site setup](docs/SITE-SETUP.md#a-slider-that-turns-by-itself)), `UiCounter` (− / +), `UiTabs`, `UiBreadcrumb`, `UiAccordion` (card, plain, accent; one open at a time), `UiSearch` and `UiLangPicker` (see [Site setup](docs/SITE-SETUP.md#search-and-languages-in-the-header))
- **Organisms:** `UiCardGrid`, `UiSlider` (see [Site setup](docs/SITE-SETUP.md#a-strip-of-slides)), `UiPageNav` (see [Site setup](docs/SITE-SETUP.md#navigation-on-a-long-page)), `UiModal`, `UiLightbox`, `UiConsent` (cookie consent; see [Site setup](docs/SITE-SETUP.md#cookie-consent)), `UiUnsubscribe` (native unsubscribe form with status confirmation)
- **Content disclosure:** `UiAiLabel` (visible AI-generated/AI-altered label with optional provenance link)
- **Consumer evidence:** `UiWithdrawal` (two-step contract withdrawal pattern with durable acknowledgement payload)
- **Children/minors:** `UiAgeGate` (configurable minimum-age choice; legal applicability remains project-owned)
- **Data rights:** `UiDataRequest` (export/deletion request form; backend process remains project-owned)
- **Extras, for the whole site:** `UiTips` (see [Site setup](docs/SITE-SETUP.md#tips-on-hover)), `UiCursor` (see [Site setup](docs/SITE-SETUP.md#a-pointer-with-a-label))
- **Tools:** `UiDevTools` (layout grid, baseline rhythm, outlines, viewport size and a visual a11y/SEO check, in development)

## What UI owns

DS7 owns the rules, DS builds and optimises static output, and UI owns what is listed here. Each zone has a permanent ID in the [DS7 technology catalog](https://github.com/ai-all-ai/ds7/blob/main/01-architecture/TECHNOLOGY-PROFILES.md), with its limits and alternatives.

| ID | What UI owns | Notes |
| --- | --- | --- |
| `UI-CONTRACT-01` | Public components, design tokens, themes, selectors and the media APIs | Build transforms such as DS class mangling must preserve this public contract by default. |
| `MEDIA-OPTIMIZE-01` | Source image processing in the development [gallery](docs/GALLERY.md): trim, flat-background removal and recompression of PNG, JPEG, WebP and AVIF | Needs the optional `sharp` peer. SVG files are skipped. |

SVG optimisation (`MEDIA-SVG-01`) and command-line processing of the images in `public/` belong to DS7: `ds7 svg` (from DS7 2.19.0) and `ds7 images`. DS does not process images.

## AI.ALL ecosystem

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

## Graph navigation

When Graphify is installed, refresh project navigation after structural code or documentation changes:

```bash
npm run graphify:update
npm run graphify:check
```

Commit `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` and `graphify-out/wiki/index.md`.
Leave cache, HTML, hidden build state and generated community articles out of Git.

## Release

Pushing a `vX.Y.Z` tag publishes the package to npm. The steps are in [Contributing](CONTRIBUTING.md#release).

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request. Report a vulnerability privately, as [SECURITY.md](SECURITY.md) describes.

## License

[MIT](LICENSE). Author: Igor Orlov.
