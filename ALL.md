# ALL.md — @ai.all/ui Instructions

> Standard UI components, monochrome tokens, and living pattern catalog.

## 1. Core Rules for Agents

1. **Tokens-Only Styling:**
   Every UI component must consume semantic CSS variables (`var(--color-*)`, `var(--radius-*)`, `var(--font-*)`). Never hard-code hex or rgb color literals; a raw colour is allowed only as a fallback, `var(--color-line, #ddd)`.

2. **Naming Convention (short, not BEM):**
   - The root is one short name: `.btn`, `.tabs`, `.counter`.
   - A component's ordinary size and appearance use its base class alone. For example, `.btn` is the default button and `-primary`, `-secondary`, `-bright`, `-light`, `-small` and `-big` are explicit choices.
   - Buttons, fields and selects share `--control-height` (44 px), `--control-height-small` (36 px) and `--control-height-big` (52 px). The spacing scale derives from `--space-1`. Project themes override values through CSS variables.
   - A `.btn` can render as a link or a native button; its element does not change its appearance. Use `-link` for a button that looks like a text link, and `-transparent` for a full-size button without a resting fill. Browser-native appearance is reset on the component root.
   - Modifiers are separate dash-prefixed classes: `class="btn -primary -big"`. Correct for any variant, size or state.
   - Inner-part selectors start at the component root and follow the DOM with direct-child combinators where applicable, for example `.counter > .value > .input`. Never rely on Vue's scoped attribute alone to identify an owned part, and never use `block__element`.
   - Read component custom properties with a fallback, such as `color: var(--tabs-ink, var(--color-ink))`; do not set default values for them on the component root. Modifiers may set values they intentionally override.
   - Adapt components to their available width with intrinsic layout or container queries. Use viewport media queries only when the page viewport itself is the requirement.
   - Restyle a part through a modifier on the root or by inheritance from the parent (`.counter.-small .btn`), not by a new long name.
   - Forbidden: `class="btn-primary-lg"`, `class="card-big"`, `class="counter__btn"`.
   - States are dash modifiers too: `.tabs .tab.-active`, `.menu.-open`. Brandbook previews force a state with `-hover`, `-active` and `-focus`.
   - `npx @ai.all/ui check` fails on BEM element names (`__`) and compound modifiers.
   - Full rules, nesting and exceptions: DS7 `02-design-system/CSS-CONVENTIONS.md` in the ds7 package.

3. **Component Anatomy:**
   - Single responsibility, pure props/emits.
   - Script setup with TypeScript: `<script setup lang="ts">`.
   - Explicitly import Vue APIs and keep core components independent of Nuxt.
   - Never use `!important` in component styles.

4. **Living Brandbook Integration:**
   Every new or modified component appears on the `/ui` brandbook page (`app/pages/ui.vue`) from the npm package with a stable pattern ID (`BTN-01`, `MODAL-01`, `GRID-01`), every variant, size, state and the dark version, before a page uses it. In Nuxt the site's own components appear there by themselves as `SITE-<Name>`: start each file with a comment that says what the block is for, and search `/ui` before writing a new one.

5. **Self-Verification:**
   Before committing, run the UI quality gates on the project's UI components:

   ```bash
   npx @ai.all/ui check --strict
   ```

6. **Developer Tools:**
   `<UiDevTools />` goes once in `app.vue` or the default layout and covers the whole site: layout grid (`Alt+G`), baseline rhythm (`Alt+R`), outlines (`Alt+O`), viewport size (`Alt+S`) and a visual a11y/SEO check (`Alt+A`). The `/ui` Tools tab switches each one. Site setting `runtimeConfig.public.uiDevTools`: `dev` (default), `always` or `off`; env `NUXT_PUBLIC_UI_DEV_TOOLS`. The grid finds the content container itself; put `data-dev-grid` on the container only when the button says "no container" or picks the wrong one. Layout tokens: `--content-width`, `--page-gutter`, `--grid-gutter`, `--cols-2` to `--cols-8`, `--grid-edge`, `--rhythm-step`.
   The source gallery at `/ui/ds` is a development-only media workflow, not a production image pipeline. Read `node_modules/@ai.all/ui/docs/GALLERY.md` before configuring or changing it.

7. **Corners, Columns, Choice and Motion:**
   - Set corners once, with `--radius-base` in the theme. Never write a radius by hand; `50%` and `999px` become `--radius-pill`.
   - Place the parts of a block with `var(--cols-n) minmax(0, 1fr)` and `column-gap: var(--grid-gutter)`, not with unequal `fr` shares.
   - Mark a chosen option, plan or payment method with `UiEdgeMark` on its top border, not with a check inside the text.
   - A slider that turns by itself uses `useTurns` and `UiSliderNav` with `v-model:playing`. Do not write another timer.

8. **Header, Long Pages and Strips:**
   - These parts are optional: add one only when the project needs it, by the table "Choose what you need" in the site setup guide.
   - Use `UiSearch`, `UiLangPicker`, `UiPageNav`, `UiSlider`, `UiTips` and `UiCursor` instead of writing these again. Read `node_modules/@ai.all/ui/docs/SITE-SETUP.md` for their setup.
   - A button colour of the site is a new `variant` name with a `.btn.-name` rule in the site's CSS, not a copy of the component. Corners are `shape` or `--ui-button-radius`.

9. **Cookie Consent:**
   Use `UiConsent` instead of writing a banner. It asks, stores the choice and reports it through `@consent`; it does not block scripts. Load every optional script from that event, by category, and put a "Cookie settings" link in the footer (`v-model:open`). Pass all texts in the page's language and raise `version` when categories, vendors or purposes change. Read `node_modules/@ai.all/ui/docs/SITE-SETUP.md`, section "Cookie consent", first.
