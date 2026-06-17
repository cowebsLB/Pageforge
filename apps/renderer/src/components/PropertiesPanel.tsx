import type { Asset, Page, Project, Section, SiteMetadata, Theme } from '@pageforge/domain';

type PropertiesPanelProps = {
  project: Project;
  page: Page | null;
  section: Section | null;
  onUpdateSection: (sectionId: string, patch: Partial<Section['props']>) => void;
  onUpdatePage: (pageId: string, patch: Partial<Page>) => void;
  onUpdateMetadata: (patch: Partial<SiteMetadata>) => void;
  onUpdateTheme: (patch: Partial<Theme>) => void;
  onSaveReusableSection: (name: string) => void;
  onAssignSectionAsset: (sectionId: string, assetId?: string) => void;
  onAssignLogoAsset: (assetId?: string) => void;
};

function itemsToEditorValue(section: Section): string {
  return section.props.items.map((item) => [item.title, item.body ?? '', item.meta ?? ''].join('|')).join('\n');
}

function parseItems(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, body = '', meta = ''] = line.split('|');
      return {
        id: `item-${Math.random().toString(36).slice(2, 10)}`,
        title: title.trim(),
        body: body.trim(),
        meta: meta.trim()
      };
    });
}

function AssetSelect({
  assets,
  value,
  onChange
}: {
  assets: Asset[];
  value?: string;
  onChange: (assetId?: string) => void;
}) {
  return (
    <select
      className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value || undefined)}
    >
      <option value="">No asset selected</option>
      {assets.map((asset) => (
        <option key={asset.id} value={asset.id}>
          {asset.fileName}
        </option>
      ))}
    </select>
  );
}

export function PropertiesPanel({
  project,
  page,
  section,
  onUpdateSection,
  onUpdatePage,
  onUpdateMetadata,
  onUpdateTheme,
  onSaveReusableSection,
  onAssignSectionAsset,
  onAssignLogoAsset
}: PropertiesPanelProps) {
  return (
    <aside className="rounded-[28px] border border-pageforge-line bg-pageforge-panel p-4 shadow-panel">
      <div className="space-y-6">
        <section>
          <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Site</p>
          <div className="mt-3 space-y-3">
            <input
              className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
              value={project.metadata.name}
              onChange={(event) => onUpdateMetadata({ name: event.target.value, logoText: event.target.value })}
              placeholder="Site name"
            />
            <input
              className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
              value={project.metadata.tagline}
              onChange={(event) => onUpdateMetadata({ tagline: event.target.value })}
              placeholder="Tagline"
            />
            <textarea
              className="min-h-24 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
              value={project.metadata.description}
              onChange={(event) => onUpdateMetadata({ description: event.target.value })}
              placeholder="Site description"
            />
            <input
              className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
              value={project.metadata.contactEmail ?? ''}
              onChange={(event) => onUpdateMetadata({ contactEmail: event.target.value })}
              placeholder="Contact email"
            />
            <AssetSelect assets={project.assets} value={project.metadata.logoAssetId} onChange={onAssignLogoAsset} />
          </div>
        </section>

        {page ? (
          <section>
            <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Page</p>
            <div className="mt-3 space-y-3">
              <input
                className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={page.name}
                onChange={(event) => onUpdatePage(page.id, { name: event.target.value })}
                placeholder="Page name"
              />
              <input
                className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={page.slug}
                onChange={(event) => onUpdatePage(page.id, { slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })}
                placeholder="page-slug"
              />
              <input
                className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={page.metadata.title}
                onChange={(event) => onUpdatePage(page.id, { metadata: { ...page.metadata, title: event.target.value } })}
                placeholder="SEO title"
              />
              <textarea
                className="min-h-24 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={page.metadata.description}
                onChange={(event) =>
                  onUpdatePage(page.id, { metadata: { ...page.metadata, description: event.target.value } })
                }
                placeholder="SEO description"
              />
            </div>
          </section>
        ) : null}

        <section>
          <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Theme</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {([
              ['accent', project.theme.accent],
              ['background', project.theme.background],
              ['foreground', project.theme.foreground],
              ['surface', project.theme.surface]
            ] as const).map(([key, value]) => (
              <label key={key} className="text-sm text-pageforge-muted">
                <span className="mb-2 block capitalize">{key}</span>
                <input
                  className="h-11 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-3 py-2 outline-none"
                  value={value}
                  onChange={(event) => onUpdateTheme({ [key]: event.target.value } as Partial<Theme>)}
                />
              </label>
            ))}
          </div>
        </section>

        {section ? (
          <section>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Section</p>
              <button
                className="rounded-full border border-pageforge-line px-3 py-1 text-xs"
                onClick={() => onSaveReusableSection(section.props.heading)}
              >
                Save reusable
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <input
                className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={section.props.eyebrow ?? ''}
                onChange={(event) => onUpdateSection(section.id, { eyebrow: event.target.value })}
                placeholder="Eyebrow"
              />
              <input
                className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={section.props.heading}
                onChange={(event) => onUpdateSection(section.id, { heading: event.target.value })}
                placeholder="Heading"
              />
              <textarea
                className="min-h-24 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={section.props.body}
                onChange={(event) => onUpdateSection(section.id, { body: event.target.value })}
                placeholder="Body copy"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                  value={section.props.primaryCtaLabel ?? ''}
                  onChange={(event) => onUpdateSection(section.id, { primaryCtaLabel: event.target.value })}
                  placeholder="Primary CTA label"
                />
                <input
                  className="w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                  value={section.props.primaryCtaHref ?? ''}
                  onChange={(event) => onUpdateSection(section.id, { primaryCtaHref: event.target.value })}
                  placeholder="Primary CTA href"
                />
              </div>
              <AssetSelect
                assets={project.assets}
                value={section.props.imageAssetId}
                onChange={(assetId) => onAssignSectionAsset(section.id, assetId)}
              />
              <textarea
                className="min-h-28 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={itemsToEditorValue(section)}
                onChange={(event) => onUpdateSection(section.id, { items: parseItems(event.target.value) })}
                placeholder="Items as title|body|meta, one per line"
              />
            </div>
          </section>
        ) : null}
      </div>
    </aside>
  );
}
