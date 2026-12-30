# Changelog

All notable changes to @ai.all/ui are recorded here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [Semantic Versioning](https://semver.org/).

## [1.6.3] - 2026-12-30

### Changed
- `README.md` links to the shared AI.ALL Graphify guide instead of repeating Graphify commands and tracked artifact rules.

## [1.6.2] - 2026-12-27

### Fixed
- Source gallery keeps `<image>.rights.json` sidecars in sync when files are moved, removed or converted from JPEG to PNG by background removal.
- Consolidated `.gallery-viewer` CSS into a single root block.
- Added unit tests covering `.rights.json` loading, malformed JSON handling and sidecar lifecycle.

## [1.6.1] - 2026-12-27

### Fixed
- Source Gallery viewer dialog uses a unique `useId` label target.

## [1.6.0] - 2026-12-27

### Added
- `UiConsent` settings include an explicit withdrawal action with `withdrawLabel`, removal of the configured storage key and a consent event that sets every category to false; the root element also carries `data-consent="banner"` for browser consent checks.
- Source gallery reads optional `<image>.rights.json` sidecars and shows source, licence, rights holder, C2PA/provenance and AI status in the viewer.
- `UiPriceBox` accepts optional renewal and cancellation evidence so subscription prices can show their terms beside the total.
- `UiUnsubscribe` provides a native, accessible unsubscribe form with hidden email/token fields, cancel and status confirmation.
- `UiAiLabel` provides visible AI-generated/AI-altered disclosure text and an optional provenance link.
- Optional Graphify automation uses package scripts and selectively tracks review artifacts.
- `UiWithdrawal` provides a two-step withdrawal form with contract reference, acknowledgement details and status confirmation.
- `UiAgeGate` provides a configurable minimum-age choice with optional local confirmation state.
- `UiDataRequest` provides a native export/deletion data-request form with status confirmation.

### Fixed
- `UiWithdrawal`, `UiUnsubscribe`, `UiDataRequest` and `UiAgeGate` generate unique heading IDs with `useId()` (preventing duplicate IDs when mounted more than once), and `UiWithdrawal`, `UiUnsubscribe`, `UiDataRequest`, `UiAgeGate` and `UiAiLabel` expose optional props for all remaining hardcoded English labels and `aria-label` strings.

## [1.5.0] - 2026-12-26

### Added

- `UiSearch` (`SEARCH-01`): search over the site's own list, also as a magnifier that opens over the header row. Accents, plurals and one mistyped letter are forgiven. `searchEntries` from `@ai.all/ui/search` does the same for a list of your own.
- `UiLangPicker` (`LANG-01`): a short and a full language menu in one, with links to this page in the other languages. The full one shows codes, notes and the languages that come later, and small flags from `@ai.all/ui/flags` if you pass them. It opens without JavaScript.
- `UiSlider` (`SLIDER-01`): a strip of slides with the next one visible at the edge, and optional turning with a pause button.
- `UiTips` (`TIP-01`): tips on hover and keyboard focus, one component for the whole site. An icon button shows its `aria-label`; `data-tip` shows a text of its own.
- `UiCursor` (`CURSOR-01`): over a picture or a card the pointer becomes a label, a picture or any look of the site. For a mouse only.
- `UiPageNav` (`PAGENAV-01`): the sections of a long page on a sticky line, found by themselves, with a button back to the top.
- `UiButton`: `shape="pill"` and `shape="rect"` for every variant, and `--ui-button-radius` for all buttons. `variant` takes a name of the site's own, which its CSS colours.
- Brandbook: the site's own components stand in the catalogue beside the package's, with their description, props and a preview. A section with `tab: true` gets its own tab. Optional touches for a whole site have a group of their own, **Extras**.

### Changed

- Brandbook: one search in the header for components, site blocks, icons, tokens and tags. The Base List is now the Full list and includes the site's blocks, and site sections also show under **All**.

### Fixed

- Developer grid (`Alt` + `G`): the columns also match the content on pages whose sections have side padding only.

### Compatibility

- A site that already passes a `variant` name the package does not know, on a dark band: the button no longer takes the light default colours there. Set the colours in the site's `.btn.-name` rule.
- A site component named `UiSearch`, `UiLangPicker`, `UiSlider`, `UiPageNav`, `UiTips` or `UiCursor` keeps replacing the package's.

### Documentation

- `docs/SITE-SETUP.md`, "Choose what you need": every optional part, when to take it and how to leave it out.

## [1.4.0] - 2026-12-26

### Added

- `--radius-base`: one number for every corner. From 0 to 2px all corners get exactly that value, pills and round controls included; above it they scale as before. `--radius-round` is for shapes that are round by meaning: the switch and the spinner.
- `--cols-2` to `--cols-8`: the width of that many of the 12 content columns, so the parts of a block start on the grid.
- `UiEdgeMark` (`EDGEMARK-01`): the mark of a chosen block, on its top border and half outside. `UiPriceBox` shows it with the new `selected` prop, which makes the box one of several plans.
- `UiSliderNav`: a pause button with `v-model:playing`, `pause-label` and `play-label`. `useTurns` (`@ai.all/ui/turns`, automatic in Nuxt) turns the slides: it waits for the pointer, the focus and a hidden tab, stops on a choice by hand, and respects reduced motion.
- `UiMedia`: `caption`, as a prop or a slot, under the frame and outside the part that crops.

### Changed

- `ui init` in a new project loads the styles as one file (`css: 'bundle'`), before the site's own, so a site class added to a ui component wins on every load. With styles per component the result depended on the load order, and a button could shift on the first page view. Existing sites keep their setting.
- Developer grid (`Alt` + `G`): it finds the page's content container instead of taking `<main>`, so the columns match the content on pages with full-width backgrounds. `data-dev-grid` still names the container; the button says so when none is found.
- Baseline rhythm (`Alt` + `R`): the lines start at the top of `<main>` and scroll with the page.
- Round parts of `UiSliderNav`, `UiCounter`, `UiStepper`, `UiTimeline`, `UiSelect`, `UiModal`, the native select, the Brandbook and the gallery follow `--radius-pill` instead of a fixed `50%`.
- `UiCardGrid` uses `--grid-gutter` between cards, so equal cards stand on the content columns.
- `UiChips` with `inline`: the legend and the choices share a baseline.

### Compatibility

With the default theme only the inline legend of `UiChips` moves, by a pixel or two. Check these in a site with its own theme:

- A site that sets `--radius-pill` or `--radius-full` to a small value: arrows, step numbers, counter buttons and close buttons were round and now follow it. To keep one round, set `border-radius: 50%` on it in the site's CSS.
- A site that sets `--grid-gutter`: `UiCardGrid` had a fixed gap of `--space-4` and now uses the gutter.
- A site that sets `--radius-sm`, `--radius-md` and `--radius-lg` one by one keeps its values. To use the single number, remove them and set `--radius-base`.
- A site where ui components with an extra class shift on load, or need doubled selectors such as `.btn.btn`: set `aiallUi: { css: 'bundle' }` and compare the pages, because rules that used to lose start to work. `docs/SITE-SETUP.md` explains the choice.
- A site with its own copy of `theme-base.css` and without the package foundation does not get the new tokens; copy them from `tokens/theme-base.css`. The components work without them.

### Documentation

- `aiallUi.devTools` takes `'dev'`, `true` or `false`; `always` belongs to `runtimeConfig.public.uiDevTools`. The comment in the site setup guide said otherwise.
- The gallery guide names several source folders and 14 columns, the Brandbook guide says where the grid and the detail level are, and the breakpoint table lists what each width does now.

## [1.3.0] - 2026-12-25

### Added

- `UiConsent` (`CONSENT-01`): a cookie consent bar with reject, settings and accept of the same weight, a switch per category, a stored choice with a version, and an event the site loads its scripts from. It takes its texts as props, works from the keyboard and does not cover the focused element. Setup: `docs/SITE-SETUP.md`, "Cookie consent".
- A ui component can use another one: the build links them, and `ui add` points the copied file at the package.

### Changed

- `ui check` follows the DS7 colour rule. `#000` and `#fff` are now reported like any other raw colour, and a colour that is only a fallback, such as `var(--color-line, #ddd)`, is allowed. `ui check --strict` can therefore fail on black or white that earlier versions accepted; use a token there.
- Component, Brandbook and gallery styles: one block for each root instead of several. The compiled CSS is the same.
- GitHub Actions: a failed `npm publish` stops the release, the shared publish workflow pins its actions to exact commits, and Dependabot skips TypeScript majors until vue-tsc supports them.

### Documentation

- One format for all guides, shared with the other AI.ALL packages. The README is a short entry page; setup details moved to `docs/SITE-SETUP.md`, and the Brandbook and developer tools have their own guide, `docs/BRANDBOOK.md`. Repeated tables and paragraphs were removed, and so was the internal `REQUIREMENTS.md`.
- SVG optimisation (`MEDIA-SVG-01`) is listed as part of DS7, not as a plan for UI.
- CSS conventions point to the right DS7 sections, 3 and 11.
- The guides name the **Tools** tab of the Brandbook correctly, and the site setup guide no longer announces a section that does not exist.

## [1.2.0] - 2026-12-24

### Added

- `UiField` and `UiSelect`: `name` and `disabled`. `UiCheckbox` and `UiSwitch`: `name` and `value`. The name goes to the native control, so these components work in a plain HTML form.
- `UiTabs`: Home and End keys.
- Brandbook: a filter by level in Components, a **Site** filter with the site's own sections, and a slot named after a card's ID or component that shows the site's version next to the original.

### Changed

- Brandbook: three tabs instead of seven. Tags, theme tokens and shared controls are folded groups on **Base**; the Base List is at the end of **Components**. Links to the former tabs still open the right place.
- Brandbook `sections` appear in **Components** under **Site** instead of as separate tabs. `?tab=<id>` still links to them.
- `ui check` reads every `<style>` block, ignores CSS comments, and reports a component whose `<script setup>` has no `lang="ts"`. `ui check --strict` can therefore report problems that earlier versions missed.
- An unknown `ui` command exits with code 1.
- `UiPriceBox` shows cents when an amount has them; whole amounts stay without decimals.
- `npm run release:check` runs the full `npm run verify`.
- Development dependencies: Vue and @vue/compiler-sfc 3.5.48, vue-tsc 3.4.4, Lighthouse 13.9.1, Playwright 1.66.1, Prettier 3.10.3.

### Fixed

- `UiTabs` can be reached from the keyboard when no tab is selected.
- `UiModal` and `UiLightbox` return focus to the opener when they are removed while open (`v-if`).
- `UiCounter` steps such as 0.1 no longer show 0.30000000000000004, and an emptied field keeps the last value.
- `UiField` clears its error as soon as the value is right.
- `UiButton` with `href` cannot be followed while loading, and a disabled link is announced as a disabled link.
- Source gallery: replacing a JPEG with its PNG result keeps a copy of another file that already had that name; animated GIF and WebP files are skipped instead of losing their animation.
- Brandbook page: three type errors that made `nuxt typecheck` fail in projects that use it.
- Brandbook and source gallery header: a site's global classes with the same names (`.finder`, `.title`, `.links`) no longer change its layout.
- Brandbook header: the settings and search panel no longer covers the site header below 1280 px or the brandbook heading.
- Brandbook token table: colour values stay on one line on a phone.
- `aiall-pack.json` carries the package version again, and a test keeps it that way.

### Security

- The source gallery's development API refuses requests from other sites, so a page open in the same browser cannot move or process files through a dev server on localhost.

### Documentation

- Correct the dev server address, the Brandbook tabs, the supported versions in the security policy and the modifier examples.

## [1.1.1] - 2026-12-10

### Changed
- Development dependencies: Vue and @vue/compiler-sfc 3.5.47, vue-tsc 3.4.1, Lighthouse 13.7.0, Playwright 1.65.2, Prettier 3.10.2. TypeScript stays on 6.0.3.
- The ecosystem page lists the current product release versions.
- Place UI gallery ignore paths before `# Project-specific rules` when that section exists.

### Documentation

- Remove npm `next` badges from ecosystem documentation while preserving stable and GitHub release badges.
- README: the UI zones of the DS7 technology catalog (`UI-CONTRACT-01`, `MEDIA-OPTIMIZE-01`), with what is and is not implemented.

## [1.1.0] - 2026-12-03

### Changed
- Keep TypeScript 6.0.3 for type checking until `vue-tsc` supports TypeScript 7.
- Ecosystem tables use live npm and GitHub release badges.
- The shared release workflow is `.github/workflows/publish.yml`; CI runs on pushes to main and pull requests only.

## [1.0.0] - 2026-12-03

### Changed

- Declare the UI components, tokens, Brandbook, Media Engine, and Nuxt module as stable public APIs for production use.
- Align component selectors, custom-property fallbacks and responsive layouts with current DS7 CSS conventions.
- Add macOS and Windows install steps to the README and show product versions in the ecosystem tables; DS 0.1.0-beta.0 is listed as published on npm `next`.
- Use the release workflow shared by all AI.ALL packages: final versions publish to npm `latest`, pre-releases to `next`, and final versions update the Homebrew formula.

### Upgrade notes

- `UiCardGrid` and `UiTimeline` wrap their list in a frame element (`.cards-frame`, `.tline-frame`) so the layout follows the width of the container. CSS that targets `.cards` or `.tline` as a direct child of a block must target the frame's child instead.
- `class` and `id` passed to `UiCardGrid` and `UiTimeline` now apply to the list element, not to the frame.
- Nested component selectors use direct-child rules (`> .row > .chip`). Overrides that select a part through a descendant (`.chips .chip`) keep working.

### Fixed

- Ignore hidden headings in the developer-tools audit's heading order and H1 count.
- Recognize host-project tokens and CSS-variable-backed RGB colors in the strict component check.

## [0.4.0] - 2026-12-02

### Changed

- The planned `0.4.0` npm release was not published and is superseded by stable `1.0.0`.

## [0.4.0-beta.4] - 2026-12-02

### Added

- Declare Vue as a required peer and Nuxt and Sharp as optional peers; include the linked documentation and shared brand assets in the package.

### Changed

- Rework README navigation, fix its performance-guide link, and remove duplicated gallery instructions.
- Remove stale package-size claims and proposals from the site setup guide.
- Route source-gallery work from the UI agent rules to its guide and clarify the production-asset boundary.
- Align ecosystem information, integration examples and the package test with the current AI.ALL registry and supported DS7 version.
- Use the current compatible Nuxt, TypeScript and Prettier toolchain; the package build remains on TypeScript 6 until `vue-tsc` supports TypeScript 7.

## [0.4.0-beta.3] - 2026-11-28

### Added

- One breakpoint set for the kit: 480, 768, 1024, 1280 and 1440 px, defined in `tokens/breakpoints.json`. `test/breakpoints.test.mjs` keeps CSS and the dev tools equal.
- Gallery source folders: the setting takes one folder or a comma-separated list inside the project. Results stay in each source folder.
- Site setup guide (`docs/SITE-SETUP.md`) and the breakpoint rule in `docs/CSS-CONVENTIONS.md`.

### Changed

- Breakpoints: the CSS uses 480, 768, 1024 and 1280 px (was 560, 640, 700, 900, 1000 and 1280 px). The brandbook header switches at 1280 px as before.
- Dev tools read the viewport band with `matchMedia` instead of `innerWidth`.
- Component JavaScript is minified in the package build (about half the size before gzip).
- Button, chips and breadcrumb styles are one nested block each, with unchanged computed styles in Chromium.
- The gallery server file layer is split out into `gallery/composables/useGalleryActions.ts`.

### Fixed

- Gallery preview URLs follow the source folder, and files are served only from the configured source folders.

## [0.4.0-beta.2] - 2026-11-28

### Added

- Brandbook sections can be supplied by the site as named slots and linked by tab ID.

### Changed

- Gallery: the selected count and a Clear selection action sit under the title; the All filter shows the total.
- Gallery: the controls row no longer shifts the title; the settings gear stays in place when the selection badge appears.
- Gallery: 12 files per row option for small icons.
- Gallery: delete confirmation stays inside the gallery frame and the gallery is on by default in development.
- Reset native button and anchor differences on `.btn`; document both directions in the brandbook. Add a full-size transparent variant and theme tokens, show selection on gallery thumbnails, place selected-file actions before Settings, and shorten the main tab labels with Tools first.

- Render the ordinary button as `.btn`; primary is explicit. Buttons, fields and selects share three height tokens and Component theme previews them together.

- The brandbook puts Component list next to Component theme and labels its HTML examples Tags.

- Rename the Dev tools tab to Tools and move the source gallery link into it.

- Brandbook settings use compact Info and Grid selects in a sidebar.

- Source gallery folder filters use link styling and wrap on narrow screens. Single-file deletion is confirmed in the gallery toolbar.

## [0.4.0-beta.1] — 2026-11-27

### Fixed

- The source gallery (`aiallUi.gallery`, `/ui/ds`) works in a site. It only ran inside this repository: from `node_modules` the site's Nitro does not compile TypeScript or auto-import, so `nuxt generate` failed on the server files and every dev page answered 500 with `defineEventHandler is not defined` and `useHead is not defined`. The server files are compiled to `dist/gallery/server/*.mjs` by `npm run build` (explicit `#imports`), and the gallery page and components import the Vue and Nuxt APIs they use. `UiChips` is imported by the gallery itself, so a site's own `UiChips` cannot replace it.
- The gallery exists in development only: a production build (`nuxt build`, `nuxt generate`) has no `/ui/ds` page, no API routes and no `.gitignore` line, whatever `aiallUi.gallery` says. Before, `nuxt generate` tried to prerender `/ui/ds` and failed.
- The gallery page has no site layout (no header, footer or floating buttons), and loads the layered token stylesheet itself, so it renders in a site that sets `aiallUi.css: false`.
- `aiall-pack.json` said 0.3.0-beta.0 in 0.4.0-beta.0; it follows the package version again.
- `ALL.md` (copied to `ui/ALL.md` in a site) no longer links a `docs/CSS-CONVENTIONS.md` that a site does not have.

### Added

- Package test: a site with the gallery configured. In development the API lists the folder, an image is served with its type and `/ui/ds` renders; `ui update` keeps the setting and the gallery still serves; in a production build the page and the API answer 404.

## [0.4.0-beta.0] — 2026-11-27

### Changed

- **Breaking (class names):** BEM element names are gone from the components, the brandbook and the gallery. Inner parts are short names scoped under the root: `.counter__btn` becomes `.btn` (`.counter .btn` in plain CSS), `.gallery__card` becomes `.card`, `.btn__spinner` becomes `.spinner`. Element modifiers are dash modifiers on the part: `.gallery-toolbar__row--settings` becomes `.row.-settings`. Projects that override these classes must rename them. Root classes and dash modifiers (`.btn.-primary`, `.tabs.-pill`) do not change.
- Brandbook page (`templates/ui.vue`): the four classes that collided with component parts are `bb-chip`, `bb-btn`, `bb-tab` and `bb-row`.
- `ui check` (Gate 3) fails on BEM element names (`block__element`), and the naming rule in `ALL.md` says so.
- The package test checks that no BEM name is left in the production CSS.
- Component styles use native CSS nesting: inner parts are written under the root (`& .btn`, `&.-small`). The compiled selectors are the same as before; brandbook screenshots are pixel-identical on desktop.
- `docs/CSS-CONVENTIONS.md`: the CSS rules that `@ai.all/ui` applies, with its exceptions (`UiDevTools` global block, `:deep()` use, transition names).
- `UiTag` and `UiDevTools` styles no longer use tag selectors next to classes; the global `html .dev-issue` became `.dev-issue`.

## [0.3.0-beta.0] — 2026-11-27

### Added

- Source gallery at `/ui/ds` (linked from the brandbook header), an option of the Nuxt module: `aiallUi: { gallery: { folder: 'ds', git: 'ignore' } }`. Browse, search, copy names or paths, select, move, delete, trim margins, remove background and optimise the images of the site's source folder, then replace the originals (a copy stays in `_backup/`). Dev server only: the API and image routes answer 404 in production. `sharp` is an optional peer dependency for the image actions. `git: 'ignore'` (default) adds the folder to the site's `.gitignore` once; `git: 'track'` leaves git alone.
- `UiGallery` with its sub-components (toolbar, viewer, results), built from the ui components. Display options and folders are one-line segments with their labels on the left.
- `UiChips` `inline` prop: the legend on the left of the choices, on one line (a group, not a fieldset).
- `UiDevTools` measures the page's real content box for the grid, so it follows the site's own container (`data-dev-grid`).
- Page width and margins come from the site's `--content-width` and `--page-gutter` (four base steps). The brandbook and the gallery share them.

- Precompiled Vue ESM, TypeScript declarations, modular scoped CSS and an optional combined minified stylesheet.
- Lighthouse, network and CSS coverage measurements for a packed-package consumer.

### Changed

- The Nuxt module uses precompiled components. Project themes override the package's layered fallback styles.
- The managed Brandbook and developer overlays are excluded by default from production. Enable them with `aiallUi.brandbook` and `aiallUi.devTools`.
- Brandbook renders the active tab first, retains previously opened tabs and loads dialogs on demand. The generated starter page links to the Brandbook when it is available.

## [0.2.0-beta.3] — 2026-11-27

### Fixed

- Brandbook shows the configured developer-tools mode when its overlays are disabled.

## [0.2.0-beta.2]

### Added

- Nuxt 4 module for package component registration, project overrides, global CSS and the Brandbook route.
- Versioned scaffold manifest, status, diff, dry-run updates and transaction rollback.
- Packed-package verification in CI for clean Nuxt, Vue/Vite and optional AI-ALL + DS7 integration.

### Fixed

- Standard Nuxt 4 initialization renders routes in place of the starter welcome screen and preserves the Nuxt config.
- Kit components import the Vue APIs they use. Developer tools share state per Vue application.
- Legacy untouched scaffold files migrate to package-backed resources. Modified files and existing component overrides are preserved.

## [0.2.0-beta.1] — 2026-11-26

### Changed

- States are dash modifiers, as in DS7: `-active` (slider dot) and the brandbook previews `-hover`, `-active`, `-focus` replace the `is-` classes; the highlight in Base elements is `-hl`.
- `ALL.md` (copied to `ui/ALL.md` by `ui init`) speaks to a project: the brandbook is `app/pages/ui.vue`, the check is `npx @ai.all/ui check --strict`.

### Fixed

- `ui init` adds `@import './theme-base.css'` and `@import './base.css'` to `app/assets/css/main.css` (creates it when missing), so the tokens reach every page and DS7's css check sees the files used.
- `ui init`: the AI-ALL pack points at the files init puts in the project (`app/assets/css/theme-base.css`, `app/pages/ui.vue`, `ui/ALL.md`), so `aiall check` passes; before, it linked to paths inside the package.

## [0.2.0-beta.0] — 2026-11-26

### Added

- Brandbook `/ui` rebuilt with four tabs kept in the URL (`?tab=`): Foundations (colours in groups with live values and contrast, type, space, radius, shadow), Base elements (every HTML tag with a sample, tag chips that outline the tag in the sample, a filterable index), Components (a spec plate and live demo per pattern ID) and Catalog (filterable table, Markdown export). Every variable, value, ID, name, description, class and snippet has a copy button.
- Brandbook layout: icons in equal cards (icon, name and copy in fixed rows), button sizes and states in an equal-cell matrix with the code under each control.
- Brandbook Dev tools tab: one section per tool with its switch, what it checks and its shortcut; INFO and GRID controls stacked in the top bar.
- Brandbook detail switch (top bar and menu, remembered): View shows demos only, Info adds names, descriptions, classes and code, Full adds every copy button.
- Brandbook navigation: the tabs and on-page links stay in a sticky bar with a menu button (native popover) on the right; anchor links land below the bar at any width. Base elements open with a full page built from plain HTML (hover shows each tag, a switch outlines every element), with the tag index at the end. Component plates show classes and usage on two copyable lines; button states show their selector.
- `UiButton`: five variants (primary, secondary, outline, ghost, link), three sizes, square and block shapes, loading state, `on-dark` for dark bands; hover, active, focus, disabled and loading are documented on light and dark.
- `UiChips` (CHIPS-01): four variants taken from the sites (pill, soft, segment, tile with icons through a slot), small and medium sizes, `on-dark`, `hide-legend`, options as strings or `{ value, label, icon }`.
- `UiAccordion` (FAQ-01): questions open one at a time on native `<details name>` with a fallback; card, plain and accent variants.
- Brandbook: placeholder guide for every field kind (example values and why), select with a round chevron badge.
- `UiDevTools` (DEVTOOLS-01), from miluzsolar's grid: layout grid (12, 16, 24 columns, a dashed line one base step outside; Alt+G or the Grid button), baseline rhythm (Alt+R), outlines (Alt+O), viewport size (Alt+S) and a visual check that marks missing alt, labels, names, heading order, h1, duplicate ids and SEO basics in red (Alt+A). Site setting `runtimeConfig.public.uiDevTools`: `dev`, `always` or `off` (`NUXT_PUBLIC_UI_DEV_TOOLS`). Layout tokens `--content-width`, `--page-gutter`, `--grid-gutter`, `--grid-edge`, `--rhythm-step`; on phones the gutter and edge are set on `:root`. The Known Tokens gate accepts custom properties set in a template style binding.
- `UiCounter` (COUNTER-01, outline and inner), `UiTabs` (TABS-01, underline and pill), `UiBreadcrumb` (BREADCRUMB-01, plain and pill); sizes, `on-dark` and forced preview states on chips, tags and slider controls.
- Brandbook variant matrices for chips, tags, counter, slider controls, tabs and breadcrumb: each variant in its own labelled row of sizes, states and dark, with class, HTML and Vue copy per cell.
- `UiModal` types: small (confirm), wide, read, side panel and bottom sheet, a photo on top; the page behind is dimmed and blurred (`--backdrop-blur`); opening animation that respects reduced motion. The brandbook shows each type with its class and Vue tag.
- Asterisk favicon for the ui demo app (light and dark). The brandbook template sets no favicon, so inside a project `/ui` shows the project's own.
- `UiIcon` (ICON-01) and `UiTag` (TAG-01, with `on-dark`).
- `tokens/base.css`: styles for plain HTML elements; `ui init` copies it.
- Tokens: inverse colours for dark bands, space scale, text sizes, shadows, control and focus tokens.
- `ui check`: Known Tokens gate fails on a `var(--x)` that no theme file or component declares.

### Changed

- All components are self-contained: they no longer import project files (i18n, icons, scenes, masks, image manifests), call missing components or use colours from other sites. Texts come in as props.
- `UiCheckbox` uses `v-model` through `defineModel`; `UiField` is a plain labelled field with browser validation; `UiModal` uses the native `<dialog>`; `UiSpecs` takes `{ value, label }` items; `UiImg` requires `width` and `height`.
- `--color-warning` darkened to `#b45309` for 4.5:1 contrast on white.

### Removed

- `UiTrust`, `UiCarousel` and `UiSlides`: page sections of one site with its own texts and photos, not kit components.

### Fixed

- Select arrow: the UiSelect badge is centred with insets, and native `<select>` gets the same round badge instead of the browser arrow stuck to the edge.
- `ui --version` printed help instead of the version.
- `exports` now exposes `bin/*`, `templates/*` and `aiall-pack.json`, so a parent package (such as ds7) can `require.resolve('@ai.all/ui/bin/ui.js')`.
- Dev playground returned 500 (`__VUE_OPTIONS_API__ is not defined`) with vue-router 5.5.2; pinned vue-router 5.5.1 via `overrides` (affects only this repo's install, not consumers).

### Compatibility

- Pre-release: install with `npm i @ai.all/ui@next`. Component props and class names may still change before 0.2.0.
- Components from 0.1.0 were copies of one site and did not build on their own. Projects that copied them should copy them again (`npx @ai.all/ui add <Component>`) and adjust props: `UiCheckbox` and `UiSwitch` use `v-model`, `UiField` takes `kind`, `hint` and `error`, `UiSpecs` takes `{ value, label }`, `UiImg` needs `width` and `height`, `UiModal` closes with `@close` and takes `size` and `placement`.
- `UiTrust`, `UiCarousel` and `UiSlides` are gone; keep a project copy if a page still uses them.
- `ui check` fails on tokens the theme does not declare. Declare project tokens in a CSS file next to `theme-base.css` or use a base token.
- Add `<UiDevTools />` to `app.vue` or the default layout for the developer tools; `runtimeConfig.public.uiDevTools` switches them (`dev`, `always`, `off`).

## [0.1.0] — 2026-11-26

### Added

- Initial pre-release of `@ai.all/ui`.
- `tokens/theme-base.css`: neutral monochrome tokens (ink, paper, line, brand, feedback, typography, radiuses).
- 21 core components in `components/ui/` (buttons, modals, selects, chips, cards, sliders, steppers, copy buttons).
- CLI `ui`: `init`, `list`, `add <Component>` commands.
- Interactive brandbook template in `templates/ui.vue`.
