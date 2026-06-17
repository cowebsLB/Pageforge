import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  main: {
    plugins: [
      externalizeDepsPlugin({
        exclude: ['@pageforge/domain']
      })
    ],
    build: {
      outDir: 'dist-electron/main',
      rollupOptions: {
        input: path.resolve(__dirname, 'src/main/index.ts')
      }
    }
  },
  preload: {
    plugins: [
      externalizeDepsPlugin({
        exclude: ['@pageforge/domain']
      })
    ],
    build: {
      outDir: 'dist-electron/preload',
      rollupOptions: {
        input: path.resolve(__dirname, 'src/preload/index.ts')
      }
    }
  },
  renderer: {
    root: path.resolve(__dirname, '../renderer'),
    plugins: [react()],
    build: {
      outDir: path.resolve(__dirname, 'dist-electron/renderer'),
      rollupOptions: {
        input: path.resolve(__dirname, '../renderer/index.html')
      }
    },
    resolve: {
      alias: {
        '@renderer': path.resolve(__dirname, '../renderer/src'),
        '@domain': path.resolve(__dirname, '../../packages/domain/src')
      }
    }
  }
});
