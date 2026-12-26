# CSS conventions

The full rules are in DS7: `02-design-system/CSS-CONVENTIONS.md` in the ds7 package (also in the DS7 repository). This page lists what `@ai.all/ui` applies, and where the ui components follow the rules and where they keep a deliberate exception.

## Applied in every component

- **Root names are short** (`.btn`, `.tabs`, `.counter`, `.pbox`, `.tline`). Variants are dash modifiers (`.btn.-big`, `.tabs.-pill`).
- **Inner parts are short and selected from the root** (`.counter > .value > .input`, `.tabs > .tab`). Follow the DOM with direct-child combinators where applicable; native nesting uses `& > .part` and `&.-small`.
- **No BEM**: no `__` element names, no `--` modifiers on elements. `npx ui check` reports them.
- **Custom properties use fallbacks when read** (`color: var(--counter-ink, var(--color-ink))`). Do not put defaults on the component root; modifiers may set values they intentionally override.
- **Responsive components follow their container**, using intrinsic layout or `container-type` and `@container`. Viewport media queries are reserved for page-viewport behavior.
- **Tokens only**: colour, space, radius and type come from `var(--color-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--text-*)`.
- **Corners follow one number.** `border-radius` is always a `--radius-*` token. Pills and round controls use `--radius-pill`, which follows `--radius-base`. `--radius-round` is only for what is round by meaning, whatever the site's corners are: the switch and the spinner.
- **Parts of a block stand on the content columns.** Use `grid-template-columns: var(--cols-4) minmax(0, 1fr)` with `column-gap: var(--grid-gutter)`, not unequal `fr` shares.
- **Texts of different size in one row share a baseline**: `align-items: baseline`. Only an icon, a badge or a control is centred against text.
- **A caption or a mark stays outside whatever clips.** The part that crops is the picture itself, not the frame around it.
- **No `!important`** in component styles.
- **ARIA state** for accessible state (`[aria-selected='true']`); dash modifiers for visual state (`.tab.-active`).

## Exceptions

- **`UiDevTools` global block.** The audit outline and the outlines tool must reach the whole page, so the block is global. Its rules are prefixed with the root (`html.dev-outlines .dev-issue`).
- **`:deep()`** is used only to reach a child ui component's root class or its svg, in the component that renders it (`.btn :deep(svg)`, `.chips`).
- **Transition names** (`page-enter-active`, `swap-leave-to`) are Vue's names and keep their suffix words.

## Checks

`npx ui check` prints what it finds; `npx ui check --strict` also exits with code 1. It runs in CI and before a release.

| Gate | Check | Rule |
| --- | --- | --- |
| **Gate 1: Token Contract** | `tokens/theme-base.css` | Verifies required semantic variables are declared (`--color-paper`, `--color-ink`, `--color-brand`, etc.). |
| **Gate 1b: Known Tokens** | Components in `<style>` | Every `var(--x)` without a fallback is declared in the theme CSS files or in the component itself. |
| **Gate 2: Token Discipline** | Components in `<style>` | Forbids raw `#hex` or `rgb()` colours, black and white included. A fallback is allowed: `var(--color-line, #ddd)`. DS7 checks the same. |
| **Gate 3: Modifier Naming** | Class attributes | Enforces separate dash-prefixed modifiers (`.-modifier`), forbids compound anti-patterns (`.btn-big`) and BEM elements (`.card__title`). |
| **Gate 4: Component Anatomy** | Vue Single File Components | Requires `<template>`, `<script setup lang="ts">`, and forbids `!important`. |

Tag selectors next to classes, id selectors and nesting depth are checked in code review.

## Specificity, scope and the brandbook page

These come from DS7 (`02-design-system/CSS-CONVENTIONS.md`, sections 3 and 11). They prevent broad selectors and unintended style coupling.

- **Nesting raises specificity.** A part rule `.counter > .value > .input` is more specific than `.input`. An override, including one in a container query, is written at the same level as the rule it overrides.
- **Scoped styles reach child roots.** A component that renders a child with root `.btn` must not use `.btn` as one of its own part names: the child root carries the parent's scope attribute and would be styled too. The brandbook's own cell wrapper is `.specimen` for this reason.
- **The brandbook page is a parent component** with root `.bb`. Its parts are nested under `.bb`, its media queries are nested under `.bb` too, and its markup uses short names (`.row`, `.tab`, `.swatch`, `.specimen`).
- **Rule order.** Nested rules stay in the place of the rule they replace. A later rule with equal specificity still wins.

## Viewport breakpoints

One viewport scale for the kit, in `tokens/breakpoints.json`: **480, 768, 1024, 1280, 1440 px**. `UiDevTools` uses it to label the current viewport band; the Brandbook, the gallery and the kit header use viewport CSS where the page layout itself needs it. Reusable UI components adapt to their container instead:

| Breakpoint | Band                      | Viewport use                        |
| ---------- | ------------------------- | ----------------------------------- |
| 480 px     | phone                     | Brandbook links, viewport-band label |
| 768 px     | tablet, narrow (portrait) | Brandbook and gallery layout        |
| 1024 px    | tablet, wide (landscape)  | gallery layout, viewport-band label |
| 1280 px    | laptop                    | kit header and viewport-band label |
| 1440 px    | desktop                   | viewport-band label                 |

Rules:

- Viewport media queries use values from this scale. Container-query thresholds are based on component content needs and do not belong in this viewport scale.
- A new viewport breakpoint needs three things in one change: a value in `tokens/breakpoints.json`, the matching query in CSS and in `UiDevTools`, and a note in this file. `test/breakpoints.test.mjs` fails until the CSS and scale agree.
- Do not use a viewport breakpoint for a reusable component's internal layout when its available container width is the real requirement.

See also [Where JavaScript reads the breakpoints](SITE-SETUP.md#where-javascript-reads-the-breakpoints).

## Verification

- Run `npm run verify` before release: it checks formatting, the test suite, strict quality gates and the packed package in Nuxt and Vite.
- The package integration tests exercise container-width behavior for the grid, timeline and stepper, plus inherited component custom properties.
