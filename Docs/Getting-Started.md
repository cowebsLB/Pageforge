# Getting Started

## Requirements

- Node.js 24 or newer
- pnpm 10 or newer
- Windows, macOS, or Linux

## Install

```bash
pnpm install
```

If Electron does not launch because the binary was skipped during install, run:

```bash
pnpm rebuild electron
```

## Development

Run the desktop app:

```bash
pnpm dev
```

Other useful commands:

```bash
pnpm typecheck
pnpm test
pnpm build
```

## First Run Workflow

1. Open PageForge.
2. Choose a built-in template.
3. Create a new project in a folder you control.
4. Edit pages, sections, site metadata, and theme values.
5. Save the project.
6. Export static files or preview them in the external browser.

## Project Files

```text
my-site.pageforge/
  project.json
  assets/
  exports/
  .pageforge/
    autosave.json
    recovery/
```

## Current Limitations

- no CMS/blog collections
- no hosting integration
- no collaboration
- no ecommerce
- limited automated UI testing so far
