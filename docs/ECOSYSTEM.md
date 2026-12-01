# UI and the AI.ALL ecosystem

<!-- Generated from src/ecosystem.json by scripts/sync-ecosystem.mjs. -->

**Registry snapshot checked:** 2026-12-02<br>
**Canonical registry:** [AI.ALL ecosystem guide](https://github.com/ai-all-ai/aiall/blob/main/docs/ECOSYSTEM.md)

This generated summary describes current package boundaries. The AI.ALL guide is the single source for the full dependency matrix, version sources and coordinated release order.

## Products

| Product | Responsibility | Release status |
| --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. | Published on npm `latest` |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | Framework-independent web standards, architecture guidance, templates, and quality checks. | Published on npm `latest` |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. | Pre-release on npm `next` |
| [DS](https://github.com/ai-all-ai/ds) (`@ai.all/ds`, not published) | Planned production build and optimization engine; not yet published or supported as an installable package. | In development; not published |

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
- DS is a future production optimization engine. Do not describe it as a CSS-only package or imply that it is available today.

Refresh this summary from the canonical AI.ALL repository with `npm run ecosystem:sync -- --require-all`.