import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import path from 'node:path';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import {
  ASSETS_DIRECTORY,
  AUTOSAVE_FILE_NAME,
  EXPORTS_DIRECTORY,
  buildStaticSite,
  createProjectFromTemplate,
  err,
  getProjectLayout,
  getProjectTemplateSummaries,
  ok,
  PROJECT_FILE_NAME,
  validateProject,
  type Asset,
  type AppResult,
  type ProjectTemplateId,
  type Project
} from '@pageforge/domain';

const RECENT_PROJECTS_FILE = path.join(app.getPath('userData'), 'recent-projects.json');

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 960,
    minWidth: 1200,
    minHeight: 760,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

function registerIpc() {
  ipcMain.handle('pageforge:create-project', async (_, name: string, templateId: ProjectTemplateId) => {
    try {
      const response = await dialog.showOpenDialog({
        title: 'Choose a folder for the new PageForge project',
        properties: ['openDirectory', 'createDirectory']
      });

      if (response.canceled || response.filePaths.length === 0) {
        return err('FILE_SYSTEM_ERROR', 'Project creation was canceled.');
      }

      const safeName = sanitizeProjectName(name || 'My PageForge Site');
      const projectRoot = path.join(response.filePaths[0], `${safeName}.pageforge`);
      const project = createProjectFromTemplate(name || 'My PageForge Site', templateId ?? 'consulting');
      await ensureProjectLayout(projectRoot);
      await writeJson(path.join(projectRoot, PROJECT_FILE_NAME), project);
      await writeJson(path.join(projectRoot, '.pageforge', AUTOSAVE_FILE_NAME), project);
      await persistRecentProject(projectRoot);
      return ok({ project, projectRoot });
    } catch (error) {
      return toFsError(error, 'Failed to create the project.');
    }
  });

  ipcMain.handle('pageforge:open-project', async (_, projectRootArg?: string) => {
    try {
      const requestedPath = projectRootArg ?? (await promptForProjectRoot());
      const projectRoot = await resolveProjectRoot(requestedPath);
      const layout = getProjectLayout(projectRoot);
      const rawProject = await readJson(layout.projectFilePath);
      const rawAutosave = await readJson(layout.autosaveFilePath).catch(() => null);
      const projectResult = validateProject(rawProject);

      if (!projectResult.ok) {
        return projectResult;
      }

      const recoveryAvailable = rawAutosave !== null && JSON.stringify(rawAutosave) !== JSON.stringify(rawProject);
      await persistRecentProject(projectRoot);
      return ok({ project: projectResult.data, projectRoot, recoveryAvailable });
    } catch (error) {
      return toFsError(error, 'Failed to open the project.');
    }
  });

  ipcMain.handle('pageforge:restore-recovery-project', async (_, projectRoot: string) => {
    try {
      const resolvedRoot = await resolveProjectRoot(projectRoot);
      const layout = getProjectLayout(resolvedRoot);
      const rawAutosave = await readJson(layout.autosaveFilePath);
      const projectResult = validateProject(stripAutosaveMarker(rawAutosave));

      if (!projectResult.ok) {
        return projectResult;
      }

      return ok({ project: projectResult.data, projectRoot: resolvedRoot, recoveryAvailable: true });
    } catch (error) {
      return toFsError(error, 'Failed to restore the autosave draft.');
    }
  });

  ipcMain.handle('pageforge:save-project', async (_, projectRoot: string, project: Project) => {
    const validated = validateProject(project);

    if (!validated.ok) {
      return validated;
    }

    try {
      await ensureProjectLayout(projectRoot);
      await writeJson(path.join(projectRoot, PROJECT_FILE_NAME), validated.data);
      const savedAt = new Date().toISOString();
      return ok({ savedAt });
    } catch (error) {
      return toFsError(error, 'Failed to save the project.');
    }
  });

  ipcMain.handle('pageforge:autosave-project', async (_, projectRoot: string, project: Project) => {
    const validated = validateProject(project);

    if (!validated.ok) {
      return validated;
    }

    try {
      await ensureProjectLayout(projectRoot);
      const autosavedAt = new Date().toISOString();
      await writeJson(path.join(projectRoot, '.pageforge', AUTOSAVE_FILE_NAME), {
        ...validated.data,
        autosavedAt
      });
      return ok({ autosavedAt });
    } catch (error) {
      return toFsError(error, 'Failed to autosave the project.');
    }
  });

  ipcMain.handle('pageforge:export-project', async (_, projectRoot: string, project: Project) => {
    const validated = validateProject(project);

    if (!validated.ok) {
      return validated;
    }

    try {
      const exportPath = await exportSite(projectRoot, validated.data);
      return ok({ exportPath });
    } catch (error) {
      return toFsError(error, 'Failed to export the site.');
    }
  });

  ipcMain.handle('pageforge:open-in-browser', async (_, projectRoot: string, project: Project) => {
    const validated = validateProject(project);

    if (!validated.ok) {
      return validated;
    }

    try {
      const exportPath = await exportSite(projectRoot, validated.data);
      await shell.openPath(path.join(exportPath, 'index.html'));
      return ok({ exportPath });
    } catch (error) {
      return toFsError(error, 'Failed to open the site in the browser.');
    }
  });

  ipcMain.handle('pageforge:list-recent-projects', async () => {
    try {
      const recent = await readJson(RECENT_PROJECTS_FILE).catch(() => []);
      return ok(Array.isArray(recent) ? recent : []);
    } catch (error) {
      return toFsError(error, 'Failed to list recent projects.');
    }
  });

  ipcMain.handle('pageforge:list-templates', async () => ok(getProjectTemplateSummaries()));

  ipcMain.handle('pageforge:import-asset', async (_, projectRoot: string) => {
    try {
      const response = await dialog.showOpenDialog({
        title: 'Import an asset',
        properties: ['openFile'],
        filters: [
          { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }
        ]
      });

      if (response.canceled || response.filePaths.length === 0) {
        return err('FILE_SYSTEM_ERROR', 'Asset import was canceled.');
      }

      await ensureProjectLayout(projectRoot);
      const sourcePath = response.filePaths[0];
      const fileName = ensureUniqueAssetName(projectRoot, path.basename(sourcePath));
      const assetPath = path.join(projectRoot, ASSETS_DIRECTORY, fileName);
      await fs.copyFile(sourcePath, assetPath);
      const fileBuffer = await fs.readFile(assetPath);
      const mimeType = getMimeType(fileName);
      const asset: Asset = {
        id: `asset-${Math.random().toString(36).slice(2, 10)}`,
        fileName,
        relativePath: `${ASSETS_DIRECTORY}/${fileName}`.replaceAll('\\', '/'),
        mimeType,
        previewDataUrl: `data:${mimeType};base64,${fileBuffer.toString('base64')}`
      };
      return ok(asset);
    } catch (error) {
      return toFsError(error, 'Failed to import the asset.');
    }
  });
}

async function ensureProjectLayout(projectRoot: string) {
  await fs.mkdir(projectRoot, { recursive: true });
  await fs.mkdir(path.join(projectRoot, ASSETS_DIRECTORY), { recursive: true });
  await fs.mkdir(path.join(projectRoot, EXPORTS_DIRECTORY), { recursive: true });
  await fs.mkdir(path.join(projectRoot, '.pageforge', 'recovery'), { recursive: true });
}

async function exportSite(projectRoot: string, project: Project): Promise<string> {
  const exportPath = path.join(projectRoot, EXPORTS_DIRECTORY);
  await fs.mkdir(exportPath, { recursive: true });

  const files = buildStaticSite(project);
  await fs.rm(exportPath, { recursive: true, force: true });
  await fs.mkdir(exportPath, { recursive: true });

  for (const file of files) {
    const destination = path.join(exportPath, file.relativePath);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, file.contents, 'utf8');
  }

  for (const asset of project.assets) {
    const source = path.join(projectRoot, asset.relativePath);
    const destination = path.join(exportPath, asset.relativePath);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.copyFile(source, destination).catch(() => undefined);
  }

  return exportPath;
}

async function readJson(filePath: string): Promise<unknown> {
  const contents = await fs.readFile(filePath, 'utf8');
  return JSON.parse(contents);
}

async function writeJson(filePath: string, value: unknown): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), 'utf8');
}

async function persistRecentProject(projectRoot: string): Promise<void> {
  const current = (await readJson(RECENT_PROJECTS_FILE).catch(() => [])) as string[];
  const next = [projectRoot, ...current.filter((entry) => entry !== projectRoot)].slice(0, 10);
  await writeJson(RECENT_PROJECTS_FILE, next);
}

async function promptForProjectRoot(): Promise<string> {
  const response = await dialog.showOpenDialog({
    title: 'Open a PageForge project',
    properties: ['openDirectory']
  });

  if (response.canceled || response.filePaths.length === 0) {
    throw new Error('Project open was canceled.');
  }

  return response.filePaths[0];
}

async function resolveProjectRoot(inputPath: string): Promise<string> {
  const normalized = path.resolve(inputPath);
  const directProjectFile = path.join(normalized, PROJECT_FILE_NAME);
  const parentProjectFile = path.join(path.dirname(normalized), PROJECT_FILE_NAME);

  if (await pathExists(directProjectFile)) {
    return normalized;
  }

  if (path.basename(normalized) === '.pageforge' && await pathExists(parentProjectFile)) {
    return path.dirname(normalized);
  }

  throw new Error(`No PageForge project.json found in "${normalized}".`);
}

function stripAutosaveMarker(value: unknown): unknown {
  if (!value || typeof value !== 'object') {
    return value;
  }

  const clone = { ...(value as Record<string, unknown>) };
  delete clone.autosavedAt;
  return clone;
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function ensureUniqueAssetName(projectRoot: string, fileName: string): string {
  const assetDir = path.join(projectRoot, ASSETS_DIRECTORY);
  const parsed = path.parse(fileName);
  let candidate = fileName;
  let index = 1;

  while (fsSync.existsSync(path.join(assetDir, candidate))) {
    candidate = `${parsed.name}-${index}${parsed.ext}`;
    index += 1;
  }

  return candidate;
}

function getMimeType(fileName: string): string {
  const extension = path.extname(fileName).toLowerCase();

  switch (extension) {
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'application/octet-stream';
  }
}

function sanitizeProjectName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'pageforge-site';
}

function toFsError<T>(error: unknown, message: string): AppResult<T> {
  if (error instanceof Error) {
    return err('FILE_SYSTEM_ERROR', `${message} ${error.message}`);
  }

  return err('FILE_SYSTEM_ERROR', message);
}
