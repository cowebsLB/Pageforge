import type { Asset, Page, Project, Section, SectionItem } from '../project/schema';

export type ExportedFile = {
  relativePath: string;
  contents: string;
};

export function buildStaticSite(project: Project): ExportedFile[] {
  const files: ExportedFile[] = [];

  for (const page of project.pages) {
    files.push({
      relativePath: getPageOutputPath(page),
      contents: buildPageHtml(project, page, false)
    });
  }

  files.push({
    relativePath: 'styles.css',
    contents: buildStyles(project)
  });

  files.push({
    relativePath: 'sitemap.xml',
    contents: buildSitemap(project)
  });

  return files;
}

export function buildPreviewDocument(project: Project, pageId?: string | null): string {
  const page = project.pages.find((entry) => entry.id === pageId) ?? project.pages[0];
  const html = buildPageHtml(project, page, true);
  return html.replace(
    /<link rel="stylesheet" href="[^"]+" \/>/,
    `<style>${buildStyles(project)}</style>`
  );
}

function buildPageHtml(project: Project, page: Page, previewMode: boolean): string {
  const navigation = project.navigation
    .map(
      (item) =>
        `<a href="${pageHref(item.slug, page.slug)}">${escapeHtml(item.label)}</a>`
    )
    .join('');
  const body = page.sections.map((section) => renderSection(section, project, page, previewMode)).join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.metadata.title)}</title>
    <meta name="description" content="${escapeHtml(page.metadata.description)}" />
    <meta property="og:title" content="${escapeHtml(page.metadata.title)}" />
    <meta property="og:description" content="${escapeHtml(page.metadata.description)}" />
    <link rel="stylesheet" href="${stylesheetHref(page.slug)}" />
  </head>
  <body>
    <header class="site-header">
      <div class="site-shell header-shell">
        <div class="brand-wrap">
          ${renderLogo(project, page, previewMode)}
          <div>
            <div class="brand">${escapeHtml(project.metadata.name)}</div>
            <div class="tagline">${escapeHtml(project.metadata.tagline)}</div>
          </div>
        </div>
        <nav>${navigation}</nav>
      </div>
    </header>
    <main class="site-shell">
      ${body}
    </main>
  </body>
</html>`;
}

function renderLogo(project: Project, page: Page, previewMode: boolean): string {
  if (!project.metadata.logoAssetId) {
    return '';
  }

  const src = resolveAssetSource(project.assets, project.metadata.logoAssetId, page, previewMode);
  if (!src) {
    return '';
  }

  return `<img class="brand-logo" src="${src}" alt="${escapeHtml(project.metadata.logoText ?? project.metadata.name)}" />`;
}

function renderSection(section: Section, project: Project, page: Page, previewMode: boolean): string {
  const toneClass = `tone-${section.props.backgroundTone}`;

  switch (section.type) {
    case 'hero':
      return `<section class="hero section ${toneClass}">
  <p class="eyebrow">${escapeHtml(section.props.eyebrow ?? '')}</p>
  <h1>${escapeHtml(section.props.heading)}</h1>
  <p class="body">${escapeHtml(section.props.body)}</p>
  <div class="actions">
    ${renderCta(section.props.primaryCtaLabel, section.props.primaryCtaHref)}
    ${renderSecondaryCta(section.props.secondaryCtaLabel, section.props.secondaryCtaHref)}
  </div>
  ${renderImage(section, project, page, previewMode)}
</section>`;
    case 'services':
    case 'features':
    case 'pricing':
    case 'faq':
    case 'gallery':
    case 'testimonials':
      return `<section class="section ${toneClass}">
  <p class="eyebrow">${escapeHtml(section.props.eyebrow ?? '')}</p>
  <h2>${escapeHtml(section.props.heading)}</h2>
  <p class="body">${escapeHtml(section.props.body)}</p>
  <div class="card-grid card-grid-${section.type}">
    ${section.props.items.map((item) => renderItem(item, section.type, project.assets, page, previewMode)).join('')}
  </div>
</section>`;
    case 'contact':
      return `<section class="section ${toneClass}" id="contact">
  <p class="eyebrow">${escapeHtml(section.props.eyebrow ?? '')}</p>
  <h2>${escapeHtml(section.props.heading)}</h2>
  <p class="body">${escapeHtml(section.props.body)}</p>
  <div class="contact-grid">
    <div class="contact-details">
      ${project.metadata.contactEmail ? `<p>Email: <a href="mailto:${escapeHtml(project.metadata.contactEmail)}">${escapeHtml(project.metadata.contactEmail)}</a></p>` : ''}
      ${project.metadata.phone ? `<p>Phone: <a href="tel:${escapeHtml(project.metadata.phone)}">${escapeHtml(project.metadata.phone)}</a></p>` : ''}
      ${project.metadata.address ? `<p>${escapeHtml(project.metadata.address)}</p>` : ''}
    </div>
    <form class="contact-form" action="${escapeHtml(section.props.formAction ?? '')}" method="post">
      <input name="name" placeholder="Your name" />
      <input name="email" type="email" placeholder="Your email" />
      <textarea name="message" placeholder="Tell us a bit about the project"></textarea>
      <button type="submit" class="cta">${escapeHtml(section.props.formSubmitLabel ?? 'Send message')}</button>
    </form>
  </div>
</section>`;
    case 'cta':
      return `<section class="section ${toneClass}">
  <p class="eyebrow">${escapeHtml(section.props.eyebrow ?? '')}</p>
  <h2>${escapeHtml(section.props.heading)}</h2>
  <p class="body">${escapeHtml(section.props.body)}</p>
  ${renderCta(section.props.primaryCtaLabel, section.props.primaryCtaHref)}
</section>`;
    case 'footer':
      return `<section class="section footer-section ${toneClass}">
  <h2>${escapeHtml(section.props.heading)}</h2>
  <p class="body">${escapeHtml(project.metadata.footerBlurb ?? section.props.body)}</p>
</section>`;
    case 'about':
    case 'text':
    default:
      return `<section class="section ${toneClass}">
  <p class="eyebrow">${escapeHtml(section.props.eyebrow ?? '')}</p>
  <h2>${escapeHtml(section.props.heading)}</h2>
  <p class="body">${escapeHtml(section.props.body)}</p>
  ${renderImage(section, project, page, previewMode)}
</section>`;
  }
}

function renderImage(section: Section, project: Project, page: Page, previewMode: boolean): string {
  if (!section.props.imageAssetId) {
    return '';
  }

  const src = resolveAssetSource(project.assets, section.props.imageAssetId, page, previewMode);
  if (!src) {
    return '';
  }

  return `<img class="section-image" src="${src}" alt="${escapeHtml(section.props.heading)}" />`;
}

function renderItem(
  item: SectionItem,
  sectionType: Section['type'],
  assets: Asset[],
  page: Page,
  previewMode: boolean
): string {
  const media = item.assetId
    ? (() => {
        const src = resolveAssetSource(assets, item.assetId, page, previewMode);
        return src ? `<img class="card-image" src="${src}" alt="${escapeHtml(item.title)}" />` : '';
      })()
    : '';

  const metaLabel =
    sectionType === 'pricing'
      ? `<p class="price">${escapeHtml(item.meta ?? '')}</p>`
      : item.meta
        ? `<p class="meta">${escapeHtml(item.meta)}</p>`
        : '';

  return `<article class="card">
  ${media}
  <h3>${escapeHtml(item.title)}</h3>
  ${metaLabel}
  <p class="body">${escapeHtml(item.body ?? '')}</p>
</article>`;
}

function renderCta(label?: string, href?: string): string {
  if (!label) {
    return '';
  }

  return `<a class="cta" href="${escapeHtml(href ?? '#')}">${escapeHtml(label)}</a>`;
}

function renderSecondaryCta(label?: string, href?: string): string {
  if (!label) {
    return '';
  }

  return `<a class="secondary-cta" href="${escapeHtml(href ?? '#')}">${escapeHtml(label)}</a>`;
}

function stylesheetHref(slug: string): string {
  return slug === '' ? './styles.css' : '../styles.css';
}

function pageHref(targetSlug: string, currentSlug: string): string {
  if (targetSlug === currentSlug) {
    return '#';
  }

  if (currentSlug === '') {
    return targetSlug === '' ? './index.html' : `./${targetSlug}/index.html`;
  }

  return targetSlug === '' ? '../index.html' : `../${targetSlug}/index.html`;
}

function getPageOutputPath(page: Page): string {
  return page.slug === '' ? 'index.html' : `${page.slug}/index.html`;
}

function buildSitemap(project: Project): string {
  const baseUrl = project.metadata.siteUrl?.replace(/\/$/, '') ?? 'https://example.com';
  const urls = project.pages
    .map((page) => {
      const href = page.slug === '' ? baseUrl : `${baseUrl}/${page.slug}`;
      return `<url><loc>${escapeHtml(href)}</loc></url>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

function buildStyles(project: Project): string {
  return `:root {
  --accent: ${project.theme.accent};
  --background: ${project.theme.background};
  --foreground: ${project.theme.foreground};
  --muted: ${project.theme.muted};
  --surface: ${project.theme.surface};
  --line: ${project.theme.line};
  --radius: ${project.theme.radius}px;
  --font-family: ${project.theme.fontFamily};
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: linear-gradient(180deg, color-mix(in srgb, var(--background) 90%, white 10%), var(--background));
  color: var(--foreground);
  font-family: var(--font-family);
}
a { color: inherit; text-decoration: none; }
img { max-width: 100%; display: block; }
.site-shell { width: min(1120px, calc(100% - 2rem)); margin: 0 auto; }
.site-header { position: sticky; top: 0; z-index: 10; background: color-mix(in srgb, var(--background) 86%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
.header-shell { display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 78px; }
.brand-wrap { display: flex; align-items: center; gap: 0.9rem; }
.brand-logo { width: 42px; height: 42px; object-fit: cover; border-radius: 12px; border: 1px solid var(--line); }
.brand { font-size: 1rem; font-weight: 700; }
.tagline { font-size: 0.8rem; color: var(--muted); }
nav { display: flex; gap: 1rem; flex-wrap: wrap; }
main { padding: 2.5rem 0 4rem; }
.section { padding: 2rem; margin-bottom: 1.5rem; border-radius: var(--radius); background: color-mix(in srgb, var(--surface) 88%, white 12%); border: 1px solid var(--line); }
.tone-accent { background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 32%, var(--surface)), color-mix(in srgb, var(--accent) 12%, var(--background))); }
.tone-muted { background: color-mix(in srgb, var(--foreground) 6%, var(--surface)); }
.hero { padding: 2.5rem; }
.hero h1, .section h2 { margin: 0 0 1rem; line-height: 1.05; }
.hero h1 { max-width: 12ch; font-size: clamp(2.5rem, 6vw, 4.75rem); }
.section h2 { font-size: clamp(1.8rem, 3vw, 2.6rem); }
.eyebrow { margin: 0 0 0.75rem; color: color-mix(in srgb, var(--accent) 84%, white 16%); text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.75rem; font-weight: 700; }
.body { color: color-mix(in srgb, var(--foreground) 88%, var(--muted) 12%); line-height: 1.7; }
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem; }
.cta, button.cta { display: inline-flex; align-items: center; justify-content: center; padding: 0.85rem 1.2rem; border-radius: 999px; background: var(--accent); color: #101010; font-weight: 700; border: 0; cursor: pointer; }
.secondary-cta { display: inline-flex; align-items: center; justify-content: center; padding: 0.85rem 1.2rem; border-radius: 999px; border: 1px solid var(--line); }
.section-image { margin-top: 1.5rem; border-radius: calc(var(--radius) - 4px); border: 1px solid var(--line); max-height: 420px; object-fit: cover; }
.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-top: 1.5rem; }
.card { padding: 1.1rem; border-radius: calc(var(--radius) - 6px); background: color-mix(in srgb, var(--background) 84%, white 16%); border: 1px solid var(--line); }
.card h3 { margin: 0 0 0.5rem; }
.card-image { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; margin-bottom: 0.85rem; }
.meta, .price { margin: 0 0 0.5rem; color: color-mix(in srgb, var(--accent) 80%, white 20%); font-weight: 700; }
.contact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; margin-top: 1rem; }
.contact-form { display: grid; gap: 0.75rem; }
.contact-form input, .contact-form textarea { width: 100%; padding: 0.85rem 1rem; border-radius: 16px; border: 1px solid var(--line); background: color-mix(in srgb, var(--background) 80%, white 20%); color: var(--foreground); }
.contact-form textarea { min-height: 140px; resize: vertical; }
.footer-section { margin-bottom: 0; }
@media (max-width: 780px) {
  .header-shell { align-items: flex-start; flex-direction: column; padding: 1rem 0; }
  .hero h1 { max-width: none; }
}`;
}

function resolveAssetSource(assets: Asset[], assetId: string, page: Page, previewMode: boolean): string | null {
  const asset = assets.find((entry) => entry.id === assetId);
  if (!asset) {
    return null;
  }

  if (previewMode && asset.previewDataUrl) {
    return asset.previewDataUrl;
  }

  return page.slug === '' ? `./${asset.relativePath}` : `../${asset.relativePath}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
