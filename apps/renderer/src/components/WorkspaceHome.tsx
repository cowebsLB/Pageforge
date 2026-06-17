import type { ProjectTemplateSummary } from '@pageforge/domain';

type WorkspaceHomeProps = {
  projectName: string;
  selectedTemplateId: string;
  templates: ProjectTemplateSummary[];
  recentProjects: string[];
  onProjectNameChange: (value: string) => void;
  onTemplateChange: (value: string) => void;
  onCreateProject: () => void;
  onOpenProject: () => void;
  onOpenRecentProject: (projectRoot: string) => void;
};

export function WorkspaceHome({
  projectName,
  selectedTemplateId,
  templates,
  recentProjects,
  onProjectNameChange,
  onTemplateChange,
  onCreateProject,
  onOpenProject,
  onOpenRecentProject
}: WorkspaceHomeProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#2a1b08,transparent_30%),radial-gradient(circle_at_80%_15%,#1f2937,transparent_28%),linear-gradient(180deg,#0f172a,#111827)] text-pageforge-paper">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[36px] border border-pageforge-line bg-pageforge-panel/80 p-10 shadow-panel">
            <p className="text-xs uppercase tracking-[0.28em] text-pageforge-ember">PageForge</p>
            <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight">
              Build polished marketing websites locally, then export them anywhere.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-pageforge-muted">
              Templates, reusable sections, site settings, responsive preview, recovery drafts, and static export are
              all part of the v1 workflow.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  className={`rounded-[28px] border p-5 text-left transition ${
                    selectedTemplateId === template.id
                      ? 'border-pageforge-ember bg-pageforge-ember/10'
                      : 'border-pageforge-line'
                  }`}
                  onClick={() => onTemplateChange(template.id)}
                >
                  <div className="font-semibold">{template.name}</div>
                  <div className="mt-2 text-sm text-pageforge-muted">{template.description}</div>
                </button>
              ))}
            </div>
          </section>
          <section className="space-y-6">
            <div className="rounded-[32px] border border-pageforge-line bg-pageforge-panel p-8 shadow-panel">
              <label className="text-sm text-pageforge-muted" htmlFor="projectName">
                New project name
              </label>
              <input
                id="projectName"
                className="mt-3 w-full rounded-2xl border border-pageforge-line bg-pageforge-ink px-4 py-3 outline-none"
                value={projectName}
                onChange={(event) => onProjectNameChange(event.target.value)}
              />
              <div className="mt-4 text-sm text-pageforge-muted">
                Selected template: <span className="text-pageforge-paper">{templates.find((template) => template.id === selectedTemplateId)?.name ?? 'None'}</span>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  className="rounded-full bg-pageforge-ember px-5 py-3 font-semibold text-black"
                  onClick={onCreateProject}
                >
                  Create project
                </button>
                <button className="rounded-full border border-pageforge-line px-5 py-3" onClick={onOpenProject}>
                  Open project
                </button>
              </div>
            </div>
            <div className="rounded-[32px] border border-pageforge-line bg-pageforge-panel p-8 shadow-panel">
              <div className="flex items-center justify-between">
                <p className="text-sm text-pageforge-muted">Recent projects</p>
              </div>
              <div className="mt-4 space-y-3">
                {recentProjects.length ? (
                  recentProjects.map((projectRoot) => (
                    <button
                      key={projectRoot}
                      className="w-full rounded-2xl border border-pageforge-line px-4 py-3 text-left"
                      onClick={() => onOpenRecentProject(projectRoot)}
                    >
                      <div className="font-medium">{projectRoot.split(/[\\/]/).at(-1)}</div>
                      <div className="truncate text-xs text-pageforge-muted">{projectRoot}</div>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-pageforge-muted">No recent projects yet.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
