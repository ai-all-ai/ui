# Brandbook and developer tools

This guide covers the `/ui` page and the overlays of `UiDevTools`. It is for anyone who builds a site with UI.

## The Brandbook page

`/ui` shows the kit with the site's own theme, on three tabs:

- **Base:** colours, type, spacing, base HTML tags, theme tokens and shared controls.
- **Components:** every component with a stable ID (`BTN-01`, `MODAL-01`), its variants, sizes and states, and the Base List.
- **Tools:** the source gallery link and a switch for each developer tool.

Copy buttons give each variable, value, ID, class and code sample. In Nuxt the page is on in development and left out of production; [Site setup](SITE-SETUP.md#nuxt) has the setting.

## Your own sections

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

## Developer tools

Put `<UiDevTools />` once in `app.vue` or the default layout: the tools then work on every page of the site. The **Tools** tab of the Brandbook has a switch for each, and the Settings panel of the page has the grid and the detail level.

- **Layout grid** (`Alt` + `G`, or the red Grid button): 12 / 16 / 24 columns inside the page's content container, `--grid-gutter` between them, a dashed line one base step outside (`--grid-edge`). The tool finds the container itself: the centred block, narrower than the window, that most sections share. Full-width backgrounds and photos do not count. If the button says **no container**, or the page has several, put `data-dev-grid` on the right one; its content box, without padding, is the grid.
- **Baseline rhythm** (`Alt` + `R`): horizontal lines every `--rhythm-step`, from the top of `<main>`. They scroll with the page, so text and gaps can be checked against them.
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
| `Esc`                         | modal, lightbox, Brandbook menu | Closes it                                        |
| `+` / `-` / `0`               | lightbox                        | Zoom in / out / fit                              |
| `Tab` / `Shift` + `Tab`       | everywhere                      | Moves focus; a 2 px ring shows where it is       |
