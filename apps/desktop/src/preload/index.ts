import { contextBridge, ipcRenderer } from 'electron';
import type { Project, ProjectTemplateSummary, Asset } from '@pageforge/domain';

contextBridge.exposeInMainWorld('pageforge', {
  createProject: (name: string, templateId: string) => ipcRenderer.invoke('pageforge:create-project', name, templateId),
  openProject: (projectRoot?: string) => ipcRenderer.invoke('pageforge:open-project', projectRoot),
  restoreRecoveryProject: (projectRoot: string) => ipcRenderer.invoke('pageforge:restore-recovery-project', projectRoot),
  saveProject: (projectRoot: string, project: Project) =>
    ipcRenderer.invoke('pageforge:save-project', projectRoot, project),
  autosaveProject: (projectRoot: string, project: Project) =>
    ipcRenderer.invoke('pageforge:autosave-project', projectRoot, project),
  exportProject: (projectRoot: string, project: Project) =>
    ipcRenderer.invoke('pageforge:export-project', projectRoot, project),
  openInBrowser: (projectRoot: string, project: Project) =>
    ipcRenderer.invoke('pageforge:open-in-browser', projectRoot, project),
  listRecentProjects: () => ipcRenderer.invoke('pageforge:list-recent-projects'),
  listTemplates: (): Promise<{ ok: true; data: ProjectTemplateSummary[] } | { ok: false; error: { code: string; message: string } }> =>
    ipcRenderer.invoke('pageforge:list-templates'),
  openRecentProject: (projectRoot: string) => ipcRenderer.invoke('pageforge:open-project', projectRoot),
  importAsset: (projectRoot: string): Promise<{ ok: true; data: Asset } | { ok: false; error: { code: string; message: string } }> =>
    ipcRenderer.invoke('pageforge:import-asset', projectRoot)
});
