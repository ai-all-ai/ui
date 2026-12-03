# UI and the AI.ALL ecosystem

<!-- Generated from src/ecosystem.json by scripts/sync-ecosystem.mjs. -->

**Registry snapshot checked:** 2026-12-03<br>
**Canonical registry:** [AI.ALL ecosystem guide](https://github.com/ai-all-ai/aiall/blob/main/docs/ECOSYSTEM.md)

This generated summary describes current package boundaries. The AI.ALL guide is the single source for the full dependency matrix, version sources and coordinated release order.

## Products

| Product | Version | Responsibility | Release status |
| --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | 1.2.0 | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. | Published on npm `latest` |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | 2.12.0 | Framework-independent web standards, architecture guidance, templates, and quality checks. | Published on npm `latest` |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | 1.0.0 | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. | Published on npm `latest` |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | 0.1.0-beta.0 | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. | Pre-release on npm `next` |

## Versions

Release versions come from the checked-out manifests; npm and GitHub values are the snapshot dated above.

| Product | Release version | npm `latest` | npm `next` | Latest GitHub release | Tested version |
| --- | --- | --- | --- | --- | --- |
| AI.ALL | 1.2.0 | 1.1.0 | No next tag | v1.1.0 | 1.2.0 |
| DS7 | 2.12.0 | 2.11.0 | 2.8.0 | v2.11.0 | 2.12.0 |
| UI | 1.0.0 | 0.4.0-beta.4 | 0.4.0-beta.4 | v0.4.0 | 1.0.0 |
| DS | 0.1.0-beta.0 | 0.1.0-beta.0 | 0.1.0-beta.0 | v0.1.0-beta.0 | 0.1.0-beta.0 |

## UI ownership

- Owns UI components, token foundations, Nuxt integration, Brandbook, and development overlays.
- Owns source-media editing and asset generation workflows.
- Does not depend at runtime on AI.ALL or DS7.

## Dependencies

- `vue`: Required peer for Vue component exports.
- `nuxt`: Optional peer for the Nuxt module.
- `sharp`: Optional peer for media operations that need image processing.

## Integration notes

- AI.ALL works without DS7 or UI. Packs are opt-in and do not install other products by themselves.
- DS7 depends on UI because its current initializer creates a Nuxt application that consumes UI components, styles, and the Brandbook. Removing that dependency requires an explicit UI-free initializer profile and an integration migration.
- UI can be used without AI.ALL or DS7. Its AI.ALL pack is optional.
- DS7 currently provides responsive image generation as well as media validation. Moving generation to UI is a target, not a completed migration; keep the DS7 command until UI feature parity and consumer migration are verified.
- DS 0.1.0-beta.0 is a tested beta on npm `next`. DS7 and UI can consume it through its Node API or Nuxt module; its API remains experimental.

Refresh this summary from the canonical AI.ALL repository with `npm run ecosystem:sync -- --require-all`.