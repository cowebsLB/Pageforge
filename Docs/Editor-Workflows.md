# Editor Workflows

## Workspace

The workspace/home screen currently supports:

- creating a project from a built-in template
- opening a project from disk
- reopening recent projects

## Page Editing

Current page-level workflow:

1. Select a page from the left sidebar.
2. Add or remove pages.
3. Edit page name and slug.
4. Edit SEO title and description.

## Section Editing

Current section-level workflow:

1. Insert a section from the section library.
2. Select the section in the canvas list.
3. Edit heading, body, eyebrow, CTAs, item rows, and image assignment in the properties panel.
4. Save the current section as reusable if needed.

## Reusable Sections

Reusable section workflow:

1. Select a section.
2. Save it as reusable.
3. Insert that reusable section into another page later.

## Theme and Site Settings

The right-side panel currently includes:

- site name
- tagline
- description
- contact email
- logo asset assignment
- accent/background/foreground/surface theme values

## Assets

Current asset workflow:

1. Import an image file from disk.
2. Store it inside the project `assets/` directory.
3. Assign it to a section image or site logo field.

## Save, Recovery, and Export

- manual save writes canonical `project.json`
- autosave writes `.pageforge/autosave.json`
- recovery can restore autosave content
- export writes static output into `exports/`
- open in browser exports first, then opens the generated site
