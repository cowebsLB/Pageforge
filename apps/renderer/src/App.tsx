import { useEffect, useState } from 'react';
import { PreviewPane } from './components/PreviewPane';
import { SectionLibrary } from './components/SectionLibrary';
import { PropertiesPanel } from './components/PropertiesPanel';
import { WorkspaceHome } from './components/WorkspaceHome';
import { useEditorStore } from './store/editor-store';

export function App() {
  const {
    mode,
    projectRoot,
    project,
    selectedPageId,
    selectedSectionId,
    lastSavedAt,
    recoveryAvailable,
    recentProjects,
    templates,
    historyPast,
    historyFuture,
    selectPage,
    selectSection,
    updateSection,
    updatePage,
    updateMetadata,
    updateTheme,
    addPage,
    removeSelectedPage,
    addSection,
    saveReusableSection,
    insertReusableSection,
    assignSectionAsset,
    assignLogoAsset,
    importAsset,
    saveProject,
    exportProject,
    openInBrowser,
    createProject,
    openProject,
    restoreRecoveryProject,
    hydrateWorkspace,
    autosave,
    undo,
    redo
  } = useEditorStore();

  const [projectName, setProjectName] = useState('My PageForge Site');
  const [selectedTemplateId, setSelectedTemplateId] = useState('consulting');

  useEffect(() => {
    void hydrateWorkspace();
  }, [hydrateWorkspace]);

  useEffect(() => {
    if (mode !== 'editor' || !project) {
      return;
    }

    const timer = window.setTimeout(() => {
      void autosave();
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [autosave, mode, project]);

  const selectedPage = project?.pages.find((page) => page.id === selectedPageId) ?? project?.pages[0] ?? null;
  const selectedSection =
    selectedPage?.sections.find((section) => section.id === selectedSectionId) ?? selectedPage?.sections[0] ?? null;

  async function handleCreateProject() {
    const result = await createProject(projectName, selectedTemplateId);
    if (!result.ok) {
      window.alert(result.error.message);
    }
  }

  async function handleOpenProject(projectRootArg?: string) {
    const result = await openProject(projectRootArg);
    if (!result.ok) {
      window.alert(result.error.message);
    }
  }

  async function handleRestoreRecovery() {
    const result = await restoreRecoveryProject();
    if (!result.ok) {
      window.alert(result.error.message);
    }
  }

  async function handleImportAsset() {
    const result = await importAsset();
    if (!result.ok) {
      window.alert(result.error.message);
    }
  }

  if (mode === 'home' || !project) {
    return (
      <WorkspaceHome
        projectName={projectName}
        selectedTemplateId={selectedTemplateId}
        templates={templates}
        recentProjects={recentProjects}
        onProjectNameChange={setProjectName}
        onTemplateChange={setSelectedTemplateId}
        onCreateProject={handleCreateProject}
        onOpenProject={() => handleOpenProject()}
        onOpenRecentProject={(projectRootArg) => handleOpenProject(projectRootArg)}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col bg-pageforge-ink text-pageforge-paper">
      <header className="border-b border-pageforge-line bg-pageforge-panel/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">PageForge</p>
            <h1 className="text-lg font-semibold">{project.metadata.name}</h1>
            <p className="text-sm text-pageforge-muted">
              {projectRoot}
              {recoveryAvailable ? ' • Recovery draft available' : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" disabled={!historyPast.length} onClick={undo}>
              Undo
            </button>
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" disabled={!historyFuture.length} onClick={redo}>
              Redo
            </button>
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" onClick={() => addPage()}>
              Add page
            </button>
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" onClick={removeSelectedPage}>
              Remove page
            </button>
            {recoveryAvailable ? (
              <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" onClick={handleRestoreRecovery}>
                Restore draft
              </button>
            ) : null}
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" onClick={() => saveProject()}>
              Save
            </button>
            <button
              className="rounded-full bg-pageforge-ember px-4 py-2 text-sm font-semibold text-black"
              onClick={() => exportProject()}
            >
              Export
            </button>
            <button className="rounded-full border border-pageforge-line px-4 py-2 text-sm" onClick={() => openInBrowser()}>
              Open in browser
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid h-full w-full max-w-[1600px] grid-cols-[300px_minmax(0,1fr)_360px] gap-4 px-4 py-4">
        <aside className="rounded-[28px] border border-pageforge-line bg-pageforge-panel p-4 shadow-panel">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Pages</p>
              <button className="rounded-full border border-pageforge-line px-3 py-1 text-xs" onClick={() => addPage()}>
                Add
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {project.pages.map((page) => (
                <button
                  key={page.id}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    page.id === selectedPage?.id
                      ? 'border-pageforge-ember bg-pageforge-ember/10'
                      : 'border-pageforge-line'
                  }`}
                  onClick={() => selectPage(page.id)}
                >
                  <div className="font-medium">{page.name}</div>
                  <div className="text-xs text-pageforge-muted">/{page.slug || ''}</div>
                </button>
              ))}
            </div>
          </div>
          <SectionLibrary
            onInsert={(type) => {
              if (!selectedPage) {
                return;
              }
              addSection(selectedPage.id, type);
            }}
          />
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Reusable</p>
              <button
                className="rounded-full border border-pageforge-line px-3 py-1 text-xs"
                disabled={!selectedSection}
                onClick={() => selectedSection && saveReusableSection(selectedSection.props.heading)}
              >
                Save
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {project.reusableSections.length ? (
                project.reusableSections.map((entry) => (
                  <button
                    key={entry.id}
                    className="w-full rounded-2xl border border-pageforge-line px-4 py-3 text-left"
                    onClick={() => selectedPage && insertReusableSection(selectedPage.id, entry.id)}
                  >
                    <div className="font-medium">{entry.name}</div>
                    <div className="text-xs text-pageforge-muted">{entry.section.type}</div>
                  </button>
                ))
              ) : (
                <p className="text-sm text-pageforge-muted">Save a section to reuse it across pages and projects.</p>
              )}
            </div>
          </div>
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.24em] text-pageforge-ember">Assets</p>
              <button className="rounded-full border border-pageforge-line px-3 py-1 text-xs" onClick={handleImportAsset}>
                Import
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {project.assets.length ? (
                project.assets.map((asset) => (
                  <div key={asset.id} className="rounded-2xl border border-pageforge-line px-4 py-3">
                    <div className="font-medium">{asset.fileName}</div>
                    <div className="text-xs text-pageforge-muted">{asset.mimeType}</div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-pageforge-muted">Import local images for logos, galleries, and section visuals.</p>
              )}
            </div>
          </div>
          <p className="mt-6 text-xs text-pageforge-muted">
            Last saved: {lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : 'Not saved yet'}
          </p>
        </aside>
        <main className="rounded-[32px] border border-pageforge-line bg-[#0b1220] p-4 shadow-panel">
          <PreviewPane project={project} pageId={selectedPage?.id ?? null} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {selectedPage?.sections.map((section) => (
              <button
                key={section.id}
                className={`rounded-2xl border px-4 py-3 text-left ${
                  section.id === selectedSection?.id ? 'border-pageforge-ember bg-pageforge-ember/5' : 'border-pageforge-line'
                }`}
                onClick={() => selectSection(section.id)}
              >
                <p className="text-xs uppercase tracking-[0.24em] text-pageforge-muted">{section.type}</p>
                <p className="mt-1 font-medium">{section.props.heading}</p>
              </button>
            ))}
          </div>
        </main>
        <PropertiesPanel
          project={project}
          page={selectedPage}
          section={selectedSection}
          onUpdateSection={(sectionId, patch) => updateSection(sectionId, patch)}
          onUpdatePage={(pageId, patch) => updatePage(pageId, patch)}
          onUpdateMetadata={updateMetadata}
          onUpdateTheme={updateTheme}
          onSaveReusableSection={saveReusableSection}
          onAssignSectionAsset={assignSectionAsset}
          onAssignLogoAsset={assignLogoAsset}
        />
      </div>
    </div>
  );
}
