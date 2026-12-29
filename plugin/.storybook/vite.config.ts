import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { sandboxPlugin } from '../scripts/sandbox-plugin.mjs';

// Storybook's own Vite config (selected in main.ts via core.builder.options.viteConfigPath).
// Without it, @storybook/react-vite would load the project's vite.config.ts, which inlines everything into one
// file (viteSingleFile, wanted only for the Figma plugin build) and sets root/build options for ui.html.
export default defineConfig({
  plugins: [sandboxPlugin(), react(), tailwindcss()],
});
