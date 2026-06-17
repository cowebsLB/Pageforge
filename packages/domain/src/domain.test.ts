import { describe, expect, it } from 'vitest';
import { buildPreviewDocument, buildStaticSite, createDefaultProject, getProjectTemplateSummaries, validateProject } from './index';

describe('domain project and export logic', () => {
  it('creates a valid default project', () => {
    const project = createDefaultProject('Demo');
    const result = validateProject(project);

    expect(result.ok).toBe(true);
  });

  it('builds a static export bundle', () => {
    const files = buildStaticSite(createDefaultProject('Demo'));

    expect(files.some((file) => file.relativePath === 'index.html')).toBe(true);
    expect(files.some((file) => file.relativePath === 'styles.css')).toBe(true);
    expect(files.some((file) => file.relativePath === 'sitemap.xml')).toBe(true);
  });

  it('provides starter templates and preview output', () => {
    const templates = getProjectTemplateSummaries();
    const preview = buildPreviewDocument(createDefaultProject('Demo', templates[0].id));

    expect(templates.length).toBeGreaterThanOrEqual(3);
    expect(preview).toContain('<style>');
  });
});
