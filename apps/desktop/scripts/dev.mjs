import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const electronExecPath = require('electron');
const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const child = spawn(`${command} exec electron-vite dev`, {
  cwd,
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    ELECTRON_EXEC_PATH: electronExecPath
  }
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
