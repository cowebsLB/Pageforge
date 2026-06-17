# Project Model

## Overview

PageForge stores website projects as a versioned JSON document plus local asset files.

## Top-Level Shape

The current project model contains:

- `version`
- `metadata`
- `navigation`
- `pages`
- `reusableSections`
- `assets`
- `theme`

## Metadata

Site metadata currently covers:

- site name
- tagline
- description
- optional site URL
- optional logo asset
- optional social image asset
- contact details
- footer blurb

## Pages

Each page contains:

- `id`
- `name`
- `slug`
- `metadata`
  - title
  - description
- `sections`

## Sections

Current section types:

- `hero`
- `about`
- `services`
- `features`
- `testimonials`
- `pricing`
- `faq`
- `gallery`
- `cta`
- `contact`
- `footer`
- `text`

Each section contains a shared property structure for:

- eyebrow
- heading
- body
- CTA labels and links
- image asset reference
- form action
- repeated items
- background tone

## Reusable Sections

Reusable sections are saved snapshots of user-selected sections that can be inserted into other pages later.

## Assets

Assets are local files copied into the project `assets/` directory. The model stores:

- `id`
- `fileName`
- `relativePath`
- `mimeType`
- optional preview data URL

Saved project data should always use relative asset paths, not machine-specific absolute paths.
