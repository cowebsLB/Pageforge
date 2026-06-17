# Architecture

## Overview

PageForge is a local-first Electron desktop application built as a small monorepo with a shared domain layer. The architecture keeps business rules and export logic outside the renderer so the editor UI stays relatively thin and the core site model remains testable.

## Layers

### `apps/desktop`

Electron desktop shell.

Responsibilities:

- window lifecycle
- preload bridge
- filesystem access
- project folder creation
- project load/save/autosave
- recent project persistence
- asset import
- export file writing
- external browser opening

### `apps/renderer`

React editor UI.

Responsibilities:

- workspace hub
- template selection
- page and section editing
- site metadata editing
- theme editing
- reusable section workflow
- preview embedding
- local user interactions and editor state

### `packages/domain`

Shared domain model and logic.

Responsibilities:

- project schema and TypeScript types
- default section factories
- template generation
- validation
- project layout constants
- static export generation
- preview document generation
- result types

## Data Ownership

### Canonical project data

Canonical user-owned project data lives in:

- `project.json`

### Non-canonical app-managed data

App-managed recovery and draft data lives in:

- `.pageforge/autosave.json`
- `.pageforge/recovery/`

The app should never silently replace canonical project data with autosave content.

## Runtime Flow

1. User creates or opens a project in the renderer.
2. Renderer calls typed preload APIs.
3. Electron validates and performs filesystem actions.
4. Shared domain logic validates or transforms the project model.
5. Renderer updates its Zustand document state.
6. Preview uses the same shared export logic as the real export pipeline.

## Editor State

State is split by concern in the renderer:

- workspace state
- current project/document state
- UI selection state
- undo/redo history

Document history is isolated from transient UI choices so undo/redo tracks meaningful content changes rather than panel toggles.

## Export Model

The export pipeline generates:

- one HTML file per page
- shared stylesheet
- sitemap
- copied asset files

The exported output is static-only and portable to generic hosting platforms.
