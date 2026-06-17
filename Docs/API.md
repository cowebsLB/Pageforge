# API

This document covers the current internal interfaces exposed between the Electron shell, renderer, and shared domain package.

## Desktop IPC Surface

The renderer talks to Electron only through the preload bridge exposed on `window.pageforge`.

### Project lifecycle

- `createProject(name, templateId)`
  - Creates a new `.pageforge` project folder using one of the built-in templates.
  - Writes canonical `project.json` and initial `.pageforge/autosave.json`.

- `openProject(projectRoot?)`
  - Opens a project from a selected directory or a known recent path.
  - Normalizes accidental selection of the internal `.pageforge` folder.

- `restoreRecoveryProject(projectRoot)`
  - Loads the autosave draft instead of canonical project data.

- `saveProject(projectRoot, project)`
  - Validates the project and writes canonical `project.json`.

- `autosaveProject(projectRoot, project)`
  - Validates the project and writes `.pageforge/autosave.json`.

### Export and preview

- `exportProject(projectRoot, project)`
  - Generates static site output into `exports/`.

- `openInBrowser(projectRoot, project)`
  - Exports the site and opens the generated `index.html` in the system browser.

### Workspace and assets

- `listRecentProjects()`
  - Returns recent project roots stored in Electron user data.

- `listTemplates()`
  - Returns the built-in template summaries from the domain layer.

- `importAsset(projectRoot)`
  - Copies a user-selected image into `assets/` and returns the generated asset record.

## Result Contract

IPC methods return a consistent result object rather than throwing raw errors across process boundaries.

```ts
type AppResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };
```

## Shared Domain API

The `@pageforge/domain` package is the source of truth for:

- project schema
- defaults and template generation
- validation
- export pipeline
- project layout constants
- result types

Key exports include:

- `projectSchema`
- `createDefaultProject`
- `createProjectFromTemplate`
- `getProjectTemplateSummaries`
- `validateProject`
- `buildStaticSite`
- `buildPreviewDocument`
- `getProjectLayout`

## Current Error Codes

- `UNKNOWN_ERROR`
- `INVALID_PROJECT`
- `PROJECT_NOT_FOUND`
- `FILE_SYSTEM_ERROR`
- `EXPORT_ERROR`
- `RECOVERY_AVAILABLE`

These are intentionally small for now and can be expanded as the app adds more granular UI handling.
