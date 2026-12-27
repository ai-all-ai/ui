# Graph Report - ui  (2026-12-27)

## Corpus Check
- 104 files · ~76,232 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .css 3)

## Summary
- 1123 nodes · 1551 edges · 95 communities (75 shown, 20 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 56 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3f499b07`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- templates/ui.vue
- ds.js
- with
- UiGallery.vue
- steps
- UiSearch.vue
- UiDevTools.vue
- UiTips.vue
- UiLangPicker.vue
- exports
- Site setup
- test-package.mjs
- UiConsent.vue
- updates
- package.json
- scripts
- compilerOptions
- README.md
- UiLightbox.vue
- devDependencies
- Changelog
- UiPageNav.vue
- projectCommand
- ui.js
- UiGalleryToolbar.vue
- UiGalleryViewer.vue
- ui.test.mjs
- UiGalleryResults.vue
- useGalleryActions
- ref_node_fs
- test.mjs
- build.mjs
- UiCursor.vue
- UiWithdrawal.vue
- Source gallery
- types.ts
- vue
- UiField.vue
- UiTabs.vue
- cellsFrom
- jumpTo
- UiChips.vue
- UiModal.vue
- Contributing to UI
- UI and the AI.ALL ecosystem
- module.d.ts
- [0.2.0-beta.0] — 2026-11-26
- [1.2.0] - 2026-12-24
- UiCounter.vue
- UiDataRequest.vue
- UiSelect.vue
- Brandbook and developer tools
- CSS conventions
- .prettierrc.json
- Security policy
- UiAgeGate.vue
- UiIcon.vue
- UiUnsubscribe.vue
- peerDependenciesMeta
- peerDependencies
- [0.4.0-beta.3] - 2026-11-28
- [1.0.0] - 2026-12-03
- [1.3.0] - 2026-12-25
- UiPriceBox.vue
- contrast
- copySelected
- pull_request_template.md
- [0.2.0-beta.1] — 2026-11-26
- [0.3.0-beta.0] — 2026-11-27
- [0.4.0-beta.1] — 2026-11-27
- [0.4.0-beta.2] - 2026-11-28
- [0.4.0-beta.4] - 2026-12-02
- [1.1.1] - 2026-12-10
- publishConfig
- repository
- release-check.sh
- setButtonToken
- [Unreleased]
- UiCheckbox.vue
- AI.ALL ecosystem
- btnTag
- closeMenu
- hits
- hlOff
- kebab
- previewTokenColor
- projectTokens
- showsLevel

## God Nodes (most connected - your core abstractions)
1. `vue` - 31 edges
2. `Changelog` - 21 edges
3. `Site setup` - 19 edges
4. `exports` - 17 edges
5. `scripts` - 17 edges
6. `compilerOptions` - 12 edges
7. `useGalleryActions()` - 10 edges
8. `DsError` - 10 edges
9. `projectCommand()` - 9 edges
10. `parseItems()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Added` --references--> `searchEntries()`  [INFERRED]
  CHANGELOG.md → runtime/search.ts
- `Search and languages in the header` --references--> `searchEntries()`  [INFERRED]
  docs/SITE-SETUP.md → runtime/search.ts
- `1. Core Rules for Agents` --references--> `useTurns()`  [INFERRED]
  ALL.md → runtime/turns.ts
- `Added` --references--> `useTurns()`  [INFERRED]
  CHANGELOG.md → runtime/turns.ts
- `A slider that turns by itself` --references--> `useTurns()`  [INFERRED]
  docs/SITE-SETUP.md → runtime/turns.ts

## Import Cycles
- None detected.

## Communities (95 total, 20 thin omitted)

### Community 0 - "templates/ui.vue"
Cohesion: 0.01
Nodes (108): allColours, baseToc, baseTokenProbe, BrandbookSection, btnColours, btnShapes, btnSizes, btnStates (+100 more)

### Community 1 - "ds.js"
Cohesion: 0.10
Nodes (36): ACTIONS, apply(), assertAction(), assertFolder(), backgroundMask(), BACKUP, DsError, ensureDir() (+28 more)

### Community 2 - "with"
Cohesion: 0.05
Nodes (46): concurrency, cancel-in-progress, group, UI_TEST_PARENT, node, os, jobs, macos (+38 more)

### Community 3 - "UiGallery.vue"
Cohesion: 0.05
Nodes (36): active, busy, closeViewer(), columns, columnsChoice, columnsPick, compare, confirmation (+28 more)

### Community 4 - "steps"
Cohesion: 0.06
Nodes (41): concurrency, cancel-in-progress, group, GH_TOKEN, TAG, TOKEN, if, needs (+33 more)

### Community 5 - "UiSearch.vue"
Cohesion: 0.07
Nodes (32): [1.5.0] - 2026-12-26, Added, Changed, Compatibility, Documentation, Fixed, asked, choose() (+24 more)

### Community 6 - "UiDevTools.vue"
Cohesion: 0.08
Nodes (32): band(), Box, box, BREAKPOINTS, contentBox(), edge, fallback, inner() (+24 more)

### Community 7 - "UiTips.vue"
Cohesion: 0.09
Nodes (28): count, host, nearest(), now, onScroll(), playing, props, stops (+20 more)

### Community 8 - "UiLangPicker.vue"
Cohesion: 0.08
Nodes (29): choose(), close(), emit, escape(), fromStart, full, isNow(), Language (+21 more)

### Community 9 - "exports"
Cohesion: 0.06
Nodes (33): import, types, import, types, exports, ./aiall-pack.json, ./bin/*, ./components/* (+25 more)

### Community 10 - "Site setup"
Cohesion: 0.07
Nodes (30): 1. Core Rules for Agents, ALL.md — @ai.all/ui Instructions, [1.4.0] - 2026-12-26, Added, Changed, Compatibility, Documentation, A button colour of the site (+22 more)

### Community 11 - "test-package.mjs"
Cohesion: 0.09
Nodes (12): ecosystem, fixture(), local(), nuxt, nuxtCli, put(), root, run() (+4 more)

### Community 12 - "UiConsent.vue"
Cohesion: 0.15
Nodes (15): chosen, close(), Consent, emit, leave(), onOpen(), open, props (+7 more)

### Community 13 - "updates"
Cohesion: 0.11
Nodes (17): patterns, include, prefix, dependency-type, actions, dev, dependency-name, update-types (+9 more)

### Community 14 - "package.json"
Cohesion: 0.12
Nodes (16): author, bin, ui, bugs, url, description, engines, node (+8 more)

### Community 15 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, benchmark, build, check, check:strict, dev, format, format:check (+9 more)

### Community 16 - "compilerOptions"
Cohesion: 0.12
Nodes (17): compilerOptions, declaration, emitDeclarationOnly, module, moduleResolution, outDir, paths, rootDir (+9 more)

### Community 17 - "README.md"
Cohesion: 0.16
Nodes (10): Commands, Components, Contributing and security, Documentation map, Graph navigation, Install, License, Quick start (+2 more)

### Community 18 - "UiLightbox.vue"
Cohesion: 0.15
Nodes (13): dialog, emit, fit, img, label, natural, onClose(), onKey() (+5 more)

### Community 19 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, esbuild@0.28.2, lighthouse@13.9.1, playwright@1.66.1, prettier@3.10.3, typescript@6.0.3, vue@3.5.48, @vue/compiler-sfc@3.5.48 (+8 more)

### Community 20 - "Changelog"
Cohesion: 0.14
Nodes (14): [0.1.0] — 2026-11-26, [0.2.0-beta.2], [0.2.0-beta.3] — 2026-11-27, [0.4.0] - 2026-12-02, [0.4.0-beta.0] — 2026-11-27, [1.1.0] - 2026-12-03, Added, Added (+6 more)

### Community 21 - "UiPageNav.vue"
Cohesion: 0.19
Nodes (12): find(), foundItems, Item, list, onScroll(), props, read(), reading (+4 more)

### Community 22 - "projectCommand"
Cohesion: 0.32
Nodes (10): files, json(), projectCommand(), expect(), location(), lock(), read(), rollback() (+2 more)

### Community 23 - "ui.js"
Cohesion: 0.29
Nodes (12): args, checkAnatomy(), checkKnownTokens(), checkModifiers(), checkTokenContract(), checkTokenDiscipline(), CWD, __dirname (+4 more)

### Community 24 - "UiGalleryToolbar.vue"
Cohesion: 0.15
Nodes (10): variants, emit, folderOptions, fuzz, fuzzOptions, off, props, quality (+2 more)

### Community 25 - "UiGalleryViewer.vue"
Cohesion: 0.18
Nodes (10): props, state, dialog, emit, GalleryViewerItem, go(), item, onKey() (+2 more)

### Community 26 - "ui.test.mjs"
Cohesion: 0.17
Nodes (6): { breakpoints, names }, root, sources, CLI, __dirname, ROOT

### Community 27 - "UiGalleryResults.vue"
Cohesion: 0.23
Nodes (9): galleryEnc(), galleryKb(), processedUrl(), src(), viewerItems, emit, NAMES, props (+1 more)

### Community 28 - "useGalleryActions"
Cohesion: 0.26
Nodes (12): galleryKey(), confirmDelete(), flat, resultKey(), useGalleryActions(), deleteFile(), loadResults(), moveSelected() (+4 more)

### Community 29 - "ref_node_fs"
Cohesion: 0.39
Nodes (7): parseRoots(), setup(), describeBlock(), members(), real(), siteBlocks(), siteBlocksModule()

### Community 30 - "test.mjs"
Cohesion: 0.17
Nodes (5): socket, [url, output], cli, files, root

### Community 31 - "build.mjs"
Cohesion: 0.17
Nodes (8): core, dist, galleryServer, input, names, root, styles, walkAll()

### Community 32 - "UiCursor.vue"
Cohesion: 0.29
Nodes (10): at, hide(), host, image, label, move(), over(), show() (+2 more)

### Community 33 - "UiWithdrawal.vue"
Cohesion: 0.25
Nodes (7): address, confirm(), emit, name, reference, step, submitted

### Community 34 - "Source gallery"
Cohesion: 0.22
Nodes (9): Browse and select, Limits, Move, delete, apply, Process, Safety, Source gallery, The screen, Turn it on (+1 more)

### Community 35 - "types.ts"
Cohesion: 0.31
Nodes (7): GalleryAction, GalleryFile, GalleryFolder, GalleryMeasure, GalleryResult, GalleryActionDeps, GalleryItem

### Community 36 - "vue"
Cohesion: 0.25
Nodes (5): group, props, root, vue, TurnsOptions

### Community 37 - "UiField.vue"
Cohesion: 0.29
Nodes (7): describedBy, invalid, model, onBlur(), onInput(), props, uid

### Community 38 - "UiTabs.vue"
Cohesion: 0.25
Nodes (6): autoId, current, list, model, prefix, props

### Community 39 - "cellsFrom"
Cohesion: 0.36
Nodes (8): cellsFrom(), chipMatrix, counterMatrix, crumbMatrix, sliderMatrix, standard(), tabsMatrix, tagMatrix

### Community 40 - "jumpTo"
Cohesion: 0.25
Nodes (8): closeQuick(), isSiteLink(), jumpTo(), reserved(), reveal(), siteTabs, tab, tabLink()

### Community 41 - "UiChips.vue"
Cohesion: 0.33
Nodes (6): isOn(), items, model, Option, props, toggle()

### Community 42 - "UiModal.vue"
Cohesion: 0.33
Nodes (5): dialog, emit, onClose(), props, titleId

### Community 43 - "Contributing to UI"
Cohesion: 0.29
Nodes (7): Before you start, Code style, Commits and pull requests, Contributing to UI, Development, Release, Rules

### Community 44 - "UI and the AI.ALL ecosystem"
Cohesion: 0.29
Nodes (6): Dependencies, Integration notes, Products, UI and the AI.ALL ecosystem, UI ownership, Versions

### Community 45 - "module.d.ts"
Cohesion: 0.29
Nodes (6): nuxt/schema, NuxtConfig, NuxtOptions, UiModuleOptions, nuxt@^4.7.1, nuxt

### Community 46 - "[0.2.0-beta.0] — 2026-11-26"
Cohesion: 0.33
Nodes (6): [0.2.0-beta.0] — 2026-11-26, Added, Changed, Compatibility, Fixed, Removed

### Community 47 - "[1.2.0] - 2026-12-24"
Cohesion: 0.33
Nodes (6): [1.2.0] - 2026-12-24, Added, Changed, Documentation, Fixed, Security

### Community 48 - "UiCounter.vue"
Cohesion: 0.47
Nodes (5): bump(), clamp(), model, onChange(), props

### Community 49 - "UiDataRequest.vue"
Cohesion: 0.40
Nodes (5): email, emit, send(), submitted, type

### Community 50 - "UiSelect.vue"
Cohesion: 0.33
Nodes (5): model, props, showError, touched, uid

### Community 51 - "Brandbook and developer tools"
Cohesion: 0.33
Nodes (5): Brandbook and developer tools, Developer tools, The Brandbook page, Your own components, Your own sections

### Community 52 - "CSS conventions"
Cohesion: 0.33
Nodes (6): Applied in every component, CSS conventions, Exceptions, Specificity, scope and the brandbook page, Verification, Viewport breakpoints

### Community 53 - ".prettierrc.json"
Cohesion: 0.33
Nodes (5): printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 54 - "Security policy"
Cohesion: 0.33
Nodes (5): In scope, Out of scope, Reporting a vulnerability, Security policy, Supported versions

### Community 55 - "UiAgeGate.vue"
Cohesion: 0.50
Nodes (4): choose(), emit, open, props

### Community 56 - "UiIcon.vue"
Cohesion: 0.40
Nodes (4): d, paths, props, UiIconName

### Community 57 - "UiUnsubscribe.vue"
Cohesion: 0.50
Nodes (4): emit, props, submit(), submitted

### Community 58 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, peerDependenciesMeta, nuxt, sharp, optional

### Community 59 - "peerDependencies"
Cohesion: 0.40
Nodes (5): peerDependencies, nuxt@^4.0.0, sharp@>=0.33.0, vue@^3.5.0, sharp

### Community 60 - "[0.4.0-beta.3] - 2026-11-28"
Cohesion: 0.50
Nodes (4): [0.4.0-beta.3] - 2026-11-28, Added, Changed, Fixed

### Community 61 - "[1.0.0] - 2026-12-03"
Cohesion: 0.50
Nodes (4): [1.0.0] - 2026-12-03, Changed, Fixed, Upgrade notes

### Community 62 - "[1.3.0] - 2026-12-25"
Cohesion: 0.50
Nodes (4): [1.3.0] - 2026-12-25, Added, Changed, Documentation

### Community 64 - "contrast"
Cohesion: 0.50
Nodes (4): Checks, contrast(), lum(), rgb()

### Community 65 - "copySelected"
Cohesion: 0.50
Nodes (4): copySelected(), notify(), selItems(), textFor()

### Community 66 - "pull_request_template.md"
Cohesion: 0.50
Nodes (3): How it was checked, What changed, Why

### Community 67 - "[0.2.0-beta.1] — 2026-11-26"
Cohesion: 0.67
Nodes (3): [0.2.0-beta.1] — 2026-11-26, Changed, Fixed

### Community 68 - "[0.3.0-beta.0] — 2026-11-27"
Cohesion: 0.67
Nodes (3): [0.3.0-beta.0] — 2026-11-27, Added, Changed

### Community 69 - "[0.4.0-beta.1] — 2026-11-27"
Cohesion: 0.67
Nodes (3): [0.4.0-beta.1] — 2026-11-27, Added, Fixed

### Community 70 - "[0.4.0-beta.2] - 2026-11-28"
Cohesion: 0.67
Nodes (3): [0.4.0-beta.2] - 2026-11-28, Added, Changed

### Community 71 - "[0.4.0-beta.4] - 2026-12-02"
Cohesion: 0.67
Nodes (3): [0.4.0-beta.4] - 2026-12-02, Added, Changed

### Community 72 - "[1.1.1] - 2026-12-10"
Cohesion: 0.67
Nodes (3): [1.1.1] - 2026-12-10, Changed, Documentation

### Community 73 - "publishConfig"
Cohesion: 0.67
Nodes (3): publishConfig, access, registry

### Community 74 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

### Community 76 - "setButtonToken"
Cohesion: 0.67
Nodes (3): changeButtonToken(), finishButtonToken(), setButtonToken()

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `vue` to `templates/ui.vue`, `UiGallery.vue`, `UiSearch.vue`, `UiDevTools.vue`, `UiTips.vue`, `UiLangPicker.vue`, `UiConsent.vue`, `package.json`, `UiLightbox.vue`, `devDependencies`, `UiPageNav.vue`, `UiGalleryToolbar.vue`, `UiGalleryViewer.vue`, `UiCursor.vue`, `UiWithdrawal.vue`, `types.ts`, `UiField.vue`, `UiTabs.vue`, `UiChips.vue`, `UiModal.vue`, `UiDataRequest.vue`, `UiSelect.vue`, `UiAgeGate.vue`, `UiIcon.vue`, `UiUnsubscribe.vue`, `peerDependencies`?**
  _High betweenness centrality (0.335) - this node is a cross-community bridge._
- **Should `templates/ui.vue` be split into smaller, more focused modules?**
  _Cohesion score 0.014925373134328358 - nodes in this community are weakly interconnected._
- **Why does `useTurns()` connect `Site setup` to `vue`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `ds.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10303030303030303 - nodes in this community are weakly interconnected._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04995374653098982 - nodes in this community are weakly interconnected._
- **Should `UiGallery.vue` be split into smaller, more focused modules?**
  _Cohesion score 0.04756871035940803 - nodes in this community are weakly interconnected._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05807200929152149 - nodes in this community are weakly interconnected._