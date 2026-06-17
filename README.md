# PageForge

Open-source desktop website builder for non-technical people.

PageForge is a cross-platform desktop app for building structured marketing websites locally and exporting them as static sites. It is designed for business owners, freelancers, and startups that need a practical builder instead of a code-first workflow.

Repository: `https://github.com/cowebsLB/Pageforge`

License: [MIT](LICENSE)

## Current Stack

- Electron with `electron-vite`
- React + TypeScript
- Tailwind CSS
- Zustand
- Shared domain package for schemas, persistence contracts, templates, and static export

## Current V1 Scope

- Local-first project workflow
- Multi-page marketing sites
- Template-based project creation
- Structured section editor
- Reusable sections
- Site settings and theme controls
- Asset import for logos and section visuals
- In-app preview
- Static export with sitemap generation
- Recovery draft handling

Out of scope for this version:

- blog/CMS collections
- collaboration or cloud sync
- ecommerce
- plugin marketplace
- managed hosting

## Project Layout

```text
my-site.pageforge/
  project.json
  assets/
  exports/
  .pageforge/
    autosave.json
    recovery/
```

## Monorepo Layout

```text
apps/
  desktop/   Electron main + preload + desktop packaging
  renderer/  React editor UI
packages/
  domain/    Shared project schema, defaults, validation, export logic
Docs/        Product, architecture, API, workflow, and contributor docs
```

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm typecheck
```

## Open Source

- [License](LICENSE)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Contributing Guide](Docs/Contributing.md)
- [Pull Request Template](.github/pull_request_template.md)
- [Issue Templates](.github/ISSUE_TEMPLATE/)

## Documentation

- [Docs Index](Docs/index.md)
- [Architecture](Docs/Architecture.md)
- [API](Docs/API.md)
- [Getting Started](Docs/Getting-Started.md)
- [Project Model](Docs/Project-Model.md)
- [Editor Workflows](Docs/Editor-Workflows.md)
- [Contributing](Docs/Contributing.md)
- [Roadmap](Docs/Roadmap.md)
- [Troubleshooting](Docs/Troubleshooting.md)
- [Worklog 2026-06-17](Docs/worklog-17-6-2026.md)

## Current Status

The repository currently contains a working desktop scaffold plus the first complete V1 core for:

- creating projects from local templates
- editing pages and sections
- changing site metadata and theme values
- saving reusable sections
- importing assets
- previewing sites in-app
- exporting static files

The next likely engineering steps are deeper UI polish, reorder interactions, and fuller renderer or end-to-end test coverage.
