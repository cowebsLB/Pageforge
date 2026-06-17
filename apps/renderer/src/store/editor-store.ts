import { create } from 'zustand';
import type {
  AppResult,
  Asset,
  Page,
  Project,
  ProjectTemplateSummary,
  Section,
  SectionProps,
  SectionType,
  SiteMetadata,
  Theme
} from '@pageforge/domain';
import { createDefaultPage, createDefaultSection } from '@pageforge/domain';

type EditorMode = 'home' | 'editor';

type EditorStore = {
  mode: EditorMode;
  projectRoot: string | null;
  project: Project | null;
  selectedPageId: string | null;
  selectedSectionId: string | null;
  lastSavedAt: string | null;
  recoveryAvailable: boolean;
  recentProjects: string[];
  templates: ProjectTemplateSummary[];
  historyPast: Project[];
  historyFuture: Project[];
  setProjectState: (project: Project, projectRoot: string, recoveryAvailable: boolean) => void;
  selectPage: (pageId: string) => void;
  selectSection: (sectionId: string) => void;
  updateSection: (sectionId: string, patch: Partial<SectionProps>) => void;
  updatePage: (pageId: string, patch: Partial<Page>) => void;
  updateMetadata: (patch: Partial<SiteMetadata>) => void;
  updateTheme: (patch: Partial<Theme>) => void;
  addPage: () => void;
  removeSelectedPage: () => void;
  addSection: (pageId: string, type: SectionType) => void;
  saveReusableSection: (name: string) => void;
  insertReusableSection: (pageId: string, reusableSectionId: string) => void;
  addAsset: (asset: Asset) => void;
  assignSectionAsset: (sectionId: string, assetId?: string) => void;
  assignLogoAsset: (assetId?: string) => void;
  importAsset: () => Promise<AppResult<Asset>>;
  hydrateWorkspace: () => Promise<void>;
  createProject: (name: string, templateId: string) => Promise<AppResult<{ projectRoot: string }>>;
  openProject: (projectRoot?: string) => Promise<AppResult<{ projectRoot: string }>>;
  restoreRecoveryProject: () => Promise<AppResult<{ projectRoot: string }>>;
  saveProject: () => Promise<AppResult<{ savedAt: string }>>;
  autosave: () => Promise<AppResult<{ autosavedAt: string }>>;
  exportProject: () => Promise<AppResult<{ exportPath: string }>>;
  openInBrowser: () => Promise<AppResult<{ exportPath: string }>>;
  undo: () => void;
  redo: () => void;
};

declare global {
  interface Window {
    pageforge: {
      createProject: (name: string, templateId: string) => Promise<AppResult<{ project: Project; projectRoot: string }>>;
      openProject: (projectRoot?: string) => Promise<AppResult<{ project: Project; projectRoot: string; recoveryAvailable: boolean }>>;
      restoreRecoveryProject: (projectRoot: string) => Promise<AppResult<{ project: Project; projectRoot: string; recoveryAvailable: boolean }>>;
      saveProject: (projectRoot: string, project: Project) => Promise<AppResult<{ savedAt: string }>>;
      autosaveProject: (projectRoot: string, project: Project) => Promise<AppResult<{ autosavedAt: string }>>;
      exportProject: (projectRoot: string, project: Project) => Promise<AppResult<{ exportPath: string }>>;
      openInBrowser: (projectRoot: string, project: Project) => Promise<AppResult<{ exportPath: string }>>;
      listRecentProjects: () => Promise<AppResult<string[]>>;
      listTemplates: () => Promise<AppResult<ProjectTemplateSummary[]>>;
      openRecentProject: (projectRoot: string) => Promise<AppResult<{ project: Project; projectRoot: string; recoveryAvailable: boolean }>>;
      importAsset: (projectRoot: string) => Promise<AppResult<Asset>>;
    };
  }
}

function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project)) as Project;
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function selectFirst(project: Project) {
  return {
    selectedPageId: project.pages[0]?.id ?? null,
    selectedSectionId: project.pages[0]?.sections[0]?.id ?? null
  };
}

function withProjectMutation(
  state: EditorStore,
  mutate: (project: Project) => Project
): Partial<EditorStore> {
  if (!state.project) {
    return {};
  }

  const current = cloneProject(state.project);
  const next = mutate(cloneProject(state.project));
  return {
    project: next,
    historyPast: [...state.historyPast, current],
    historyFuture: []
  };
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  mode: 'home',
  projectRoot: null,
  project: null,
  selectedPageId: null,
  selectedSectionId: null,
  lastSavedAt: null,
  recoveryAvailable: false,
  recentProjects: [],
  templates: [],
  historyPast: [],
  historyFuture: [],
  setProjectState: (project, projectRoot, recoveryAvailable) =>
    set({
      mode: 'editor',
      projectRoot,
      project,
      recoveryAvailable,
      historyPast: [],
      historyFuture: [],
      ...selectFirst(project)
    }),
  selectPage: (pageId) => {
    const project = get().project;
    const page = project?.pages.find((entry) => entry.id === pageId);
    set({
      selectedPageId: pageId,
      selectedSectionId: page?.sections[0]?.id ?? null
    });
  },
  selectSection: (sectionId) => set({ selectedSectionId: sectionId }),
  updateSection: (sectionId, patch) =>
    set((state) =>
      withProjectMutation(state, (project) => ({
        ...project,
        pages: project.pages.map((page) => ({
          ...page,
          sections: page.sections.map((section) =>
            section.id === sectionId ? { ...section, props: { ...section.props, ...patch } } : section
          )
        }))
      }))
    ),
  updatePage: (pageId, patch) =>
    set((state) =>
      withProjectMutation(state, (project) => ({
        ...project,
        pages: project.pages.map((page) => (page.id === pageId ? { ...page, ...patch } : page)),
        navigation: project.navigation.map((item) =>
          item.pageId === pageId
            ? {
                ...item,
                label: patch.name ?? item.label,
                slug: patch.slug ?? item.slug
              }
            : item
        )
      }))
    ),
  updateMetadata: (patch) =>
    set((state) =>
      withProjectMutation(state, (project) => ({
        ...project,
        metadata: { ...project.metadata, ...patch }
      }))
    ),
  updateTheme: (patch) =>
    set((state) =>
      withProjectMutation(state, (project) => ({
        ...project,
        theme: { ...project.theme, ...patch }
      }))
    ),
  addPage: () =>
    set((state) => {
      if (!state.project) {
        return {};
      }

      const page = createDefaultPage(`Page ${state.project.pages.length + 1}`, `page-${state.project.pages.length + 1}`);
      const mutation = withProjectMutation(state, (project) => ({
        ...project,
        pages: [...project.pages, page],
        navigation: [...project.navigation, { pageId: page.id, label: page.name, slug: page.slug }]
      }));

      return {
        ...mutation,
        selectedPageId: page.id,
        selectedSectionId: page.sections[0]?.id ?? null
      };
    }),
  removeSelectedPage: () =>
    set((state) => {
      if (!state.project || state.project.pages.length <= 1 || !state.selectedPageId) {
        return {};
      }

      const mutation = withProjectMutation(state, (project) => {
        const pages = project.pages.filter((page) => page.id !== state.selectedPageId);
        return {
          ...project,
          pages,
          navigation: project.navigation.filter((item) => item.pageId !== state.selectedPageId)
        };
      });
      const nextProject = mutation.project as Project;
      return {
        ...mutation,
        ...selectFirst(nextProject)
      };
    }),
  addSection: (pageId, type) =>
    set((state) => {
      const section = createDefaultSection(type);
      const mutation = withProjectMutation(state, (project) => ({
        ...project,
        pages: project.pages.map((page) =>
          page.id === pageId ? { ...page, sections: [...page.sections, section] } : page
        )
      }));

      return {
        ...mutation,
        selectedSectionId: section.id
      };
    }),
  saveReusableSection: (name) =>
    set((state) => {
      if (!state.project || !state.selectedSectionId) {
        return {};
      }

      const currentSection = state.project.pages
        .flatMap((page) => page.sections)
        .find((section) => section.id === state.selectedSectionId);
      if (!currentSection) {
        return {};
      }

      return withProjectMutation(state, (project) => ({
        ...project,
        reusableSections: [
          ...project.reusableSections,
          {
            id: `reusable-${Math.random().toString(36).slice(2, 10)}`,
            name: name.trim() || currentSection.props.heading,
            section: cloneValue(currentSection)
          }
        ]
      }));
    }),
  insertReusableSection: (pageId, reusableSectionId) =>
    set((state) => {
      if (!state.project) {
        return {};
      }

      const reusableSection = state.project.reusableSections.find((entry) => entry.id === reusableSectionId);
      if (!reusableSection) {
        return {};
      }

      const section: Section = {
        ...cloneValue(reusableSection.section),
        id: `section-${Math.random().toString(36).slice(2, 10)}`
      };
      const mutation = withProjectMutation(state, (project) => ({
        ...project,
        pages: project.pages.map((page) =>
          page.id === pageId ? { ...page, sections: [...page.sections, section] } : page
        )
      }));
      return {
        ...mutation,
        selectedSectionId: section.id
      };
    }),
  addAsset: (asset) =>
    set((state) =>
      withProjectMutation(state, (project) => ({
        ...project,
        assets: [...project.assets, asset]
      }))
    ),
  assignSectionAsset: (sectionId, assetId) =>
    get().updateSection(sectionId, { imageAssetId: assetId }),
  assignLogoAsset: (assetId) =>
    get().updateMetadata({ logoAssetId: assetId }),
  importAsset: async () => {
    const { projectRoot } = get();
    if (!projectRoot) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } };
    }
    const result = await window.pageforge.importAsset(projectRoot);
    if (result.ok) {
      get().addAsset(result.data);
    }
    return result;
  },
  hydrateWorkspace: async () => {
    const [recentResult, templateResult] = await Promise.all([
      window.pageforge.listRecentProjects(),
      window.pageforge.listTemplates()
    ]);

    set({
      recentProjects: recentResult.ok ? recentResult.data : [],
      templates: templateResult.ok ? templateResult.data : []
    });
  },
  createProject: async (name, templateId) => {
    const result = await window.pageforge.createProject(name, templateId);
    if (result.ok) {
      get().setProjectState(result.data.project, result.data.projectRoot, false);
      return { ok: true, data: { projectRoot: result.data.projectRoot } };
    }
    return result;
  },
  openProject: async (projectRoot) => {
    const result = await window.pageforge.openProject(projectRoot);
    if (result.ok) {
      get().setProjectState(result.data.project, result.data.projectRoot, result.data.recoveryAvailable);
      return { ok: true, data: { projectRoot: result.data.projectRoot } };
    }
    return result;
  },
  restoreRecoveryProject: async () => {
    const { projectRoot } = get();
    if (!projectRoot) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } };
    }
    const result = await window.pageforge.restoreRecoveryProject(projectRoot);
    if (result.ok) {
      get().setProjectState(result.data.project, result.data.projectRoot, true);
      return { ok: true, data: { projectRoot: result.data.projectRoot } };
    }
    return result;
  },
  saveProject: async () => {
    const { projectRoot, project } = get();
    if (!projectRoot || !project) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } } as AppResult<{ savedAt: string }>;
    }
    const result = await window.pageforge.saveProject(projectRoot, project);
    if (result.ok) {
      set({ lastSavedAt: result.data.savedAt, recoveryAvailable: false });
    }
    return result;
  },
  autosave: async () => {
    const { projectRoot, project } = get();
    if (!projectRoot || !project) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } } as AppResult<{ autosavedAt: string }>;
    }
    return window.pageforge.autosaveProject(projectRoot, project);
  },
  exportProject: async () => {
    const { projectRoot, project } = get();
    if (!projectRoot || !project) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } } as AppResult<{ exportPath: string }>;
    }
    return window.pageforge.exportProject(projectRoot, project);
  },
  openInBrowser: async () => {
    const { projectRoot, project } = get();
    if (!projectRoot || !project) {
      return { ok: false, error: { code: 'PROJECT_NOT_FOUND', message: 'No project is open.' } } as AppResult<{ exportPath: string }>;
    }
    return window.pageforge.openInBrowser(projectRoot, project);
  },
  undo: () =>
    set((state) => {
      if (!state.project || state.historyPast.length === 0) {
        return {};
      }
      const previous = state.historyPast[state.historyPast.length - 1];
      return {
        project: previous,
        historyPast: state.historyPast.slice(0, -1),
        historyFuture: [cloneProject(state.project), ...state.historyFuture],
        ...selectFirst(previous)
      };
    }),
  redo: () =>
    set((state) => {
      if (!state.historyFuture.length) {
        return {};
      }
      const next = state.historyFuture[0];
      return {
        project: next,
        historyPast: state.project ? [...state.historyPast, cloneProject(state.project)] : state.historyPast,
        historyFuture: state.historyFuture.slice(1),
        ...selectFirst(next)
      };
    })
}));
