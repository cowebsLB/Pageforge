export const PROJECT_FILE_NAME = 'project.json';
export const INTERNAL_DIRECTORY = '.pageforge';
export const AUTOSAVE_FILE_NAME = 'autosave.json';
export const RECOVERY_DIRECTORY = 'recovery';
export const ASSETS_DIRECTORY = 'assets';
export const EXPORTS_DIRECTORY = 'exports';

export function getProjectLayout(rootPath: string) {
  return {
    rootPath,
    projectFilePath: `${rootPath}/${PROJECT_FILE_NAME}`,
    assetsPath: `${rootPath}/${ASSETS_DIRECTORY}`,
    exportsPath: `${rootPath}/${EXPORTS_DIRECTORY}`,
    internalPath: `${rootPath}/${INTERNAL_DIRECTORY}`,
    autosaveFilePath: `${rootPath}/${INTERNAL_DIRECTORY}/${AUTOSAVE_FILE_NAME}`,
    recoveryPath: `${rootPath}/${INTERNAL_DIRECTORY}/${RECOVERY_DIRECTORY}`
  };
}
