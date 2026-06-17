# Troubleshooting

## Electron does not launch

If Electron was installed without its binary:

```bash
pnpm rebuild electron
```

Then retry:

```bash
pnpm dev
```

## Project open fails with `.pageforge` in the path

PageForge now normalizes accidental selection of the internal `.pageforge` folder, but older runs or bad recent-project data may still expose this issue briefly. Re-open the parent `my-site.pageforge` folder if needed.

## TypeScript passes but runtime fails

Check whether the issue belongs to:

- Electron main process
- preload bridge
- renderer UI
- shared domain/export logic

Use `pnpm build` to validate the desktop and renderer bundles together.

## Exported site looks wrong

Check:

- missing asset imports
- invalid asset assignments
- page slug changes affecting relative links
- theme values using invalid colors

## Recovery draft appears unexpectedly

This usually means the autosave file differs from canonical project data. Use restore only if the draft contains newer work you want to keep.
