# Contributing to UI

`@ai.all/ui` is a standalone UI kit: tokens, base HTML styles, Vue components and the `/ui` Brandbook. Changes should make the kit clearer, more reusable or more correct.

## Before you start

- Open an issue first for a new component, a new token group or a change that breaks existing projects (major version).
- Small corrections (typos, a wrong class, a broken example) can go straight to a pull request.

## Development

```bash
npm install          # Nuxt, for the demo and the build check
npm run dev          # the Brandbook at http://localhost:4700/ui
npm test             # the CLI smoke run and every test file
npm run test:one -- test/ui.test.mjs
npm run check:strict # the quality gates on components/ui
npx playwright install chromium
npm run verify       # formatting, unit tests, quality gates and packed-package integration
```

`npm run build` writes ESM, CSS and declarations to `dist/`; `npm pack` runs it. For a Lighthouse and asset-size record, run `npm run benchmark -- URL OUTPUT.json`.

The package runtime and CLI support Node.js 18 or newer. The full build and packed-package integration follow the locked Nuxt engine, currently Node 22.22.3+. CI runs the CLI tests on Linux with Node 18, 20, 22 and 24, plus Node 22 on Windows, for `main` and stable `v*` tags; it verifies the packed archive in independent Nuxt and Vite applications on Node 24. Run the workflow manually to include the optional macOS Node 22 check (`.github/workflows/ci.yml`). Keep `bin/` and `test/` to APIs that Node 18 has: for example no `import.meta.resolve`, `import.meta.dirname` or `Object.groupBy`.

## Rules

- A component is self-contained: only ui tokens, texts through props, no imports from a project. It may use another ui component (`import UiButton from './UiButton.vue'`); the build and `ui add` resolve that import.
- A new component or variant appears in `templates/ui.vue` first, with its ID, every size, state and the dark version, before a page uses it.
- Colours only from tokens; variants as separate dash modifiers (`.btn.-outline`); no `!important`.
- Every document is in English. Example copy is placeholder text, never real contact data.
- A user-visible change needs a line in `CHANGELOG.md` under `Unreleased`.

## Code style

Prettier formats JavaScript, TypeScript, Vue, JSON and YAML; `npm run format` applies it. Component CSS follows [CSS conventions](docs/CSS-CONVENTIONS.md): one block for each root, with its parts nested inside.

## Commits and pull requests

- Commits follow Conventional Commits (`feat(ui): …`, `fix(tokens): …`) with no trailers.
- One pull request covers one topic. Fill in the pull request template and say how the change was checked.

## Release

1. Move the `Unreleased` lines under a new version heading and set the same version in `package.json` and `aiall-pack.json`.
2. `npm run release:check` (clean tree, CHANGELOG section, version not yet on npm, `npm run verify`).
3. Push the commit and wait for CI.
4. Push the tag. **This publishes the package to npm and cannot be undone**; if a release is wrong, fix it in a new patch version and do not move the tag.

```bash
git tag -a vX.Y.Z -m "Release X.Y.Z"   # X.Y.Z: the version in package.json
git push origin vX.Y.Z
```

What the tag starts is described in the AI.ALL [release guide](https://github.com/ai-all-ai/aiall/blob/main/docs/RELEASE.md#publish).
