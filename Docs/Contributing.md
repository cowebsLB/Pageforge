# Contributing

## Principles

PageForge is intended to stay approachable for contributors who are strongest in TypeScript and frontend work, while still keeping desktop and domain boundaries clear.

Repository home: `https://github.com/cowebsLB/Pageforge`

## Before Changing Code

1. Read [Architecture](Architecture.md).
2. Read [Project Model](Project-Model.md).
3. Confirm whether your change belongs in:
   - Electron shell
   - renderer UI
   - shared domain logic

## Development Rules

- keep filesystem and OS integration in Electron
- keep renderer relatively thin
- keep project rules and export logic in `packages/domain`
- do not bypass the preload bridge
- prefer typed result objects over thrown cross-process errors
- do not let autosave overwrite canonical saved data

## Validation

Run these before submitting changes:

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Documentation

If you change:

- project schema
- IPC surface
- template behavior
- export behavior
- editor workflow

update the related docs in `docs/` in the same change.
update the related docs in `Docs/` in the same change.
