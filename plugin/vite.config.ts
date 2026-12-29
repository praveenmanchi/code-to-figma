import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { resolve } from 'node:path';
import { sandboxPlugin } from './scripts/sandbox-plugin.mjs';

// Builds the plugin UI as one inlined HTML file (Figma loads ui.html as a string).
export default defineConfig({
  root: resolve(__dirname, 'src/ui'),
  plugins: [sandboxPlugin(), react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: false,
    target: 'es2020',
    rollupOptions: { input: resolve(__dirname, 'src/ui/ui.html') },
  },
});
