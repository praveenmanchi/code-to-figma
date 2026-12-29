// "virtual:c2f-sandbox": the script of the preview frame (src/sandbox) as one string, so that it can be written into the frame.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ID = 'virtual:c2f-sandbox';
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/sandbox');
const require = createRequire(import.meta.url);

/** "x.css?raw" is a file as text, as in Vite. */
const rawFiles = {
  name: 'raw-files',
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, (args) => ({ path: require.resolve(args.path.replace(/\?raw$/, '')), namespace: 'raw' }));
    b.onLoad({ filter: /.*/, namespace: 'raw' }, async (args) => ({ contents: await readFile(args.path, 'utf8'), loader: 'text' }));
  },
};

/** @returns {import('vite').Plugin} */
export function sandboxPlugin() {
  return {
    name: 'c2f-sandbox',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    async load(id) {
      if (id !== `\0${ID}`) return undefined;
      const { outputFiles, metafile } = await build({
        entryPoints: [resolve(DIR, 'main.ts')], bundle: true, write: false, minify: true, metafile: true, plugins: [rawFiles],
        format: 'iife', target: 'es2020', platform: 'browser', define: { 'process.env.NODE_ENV': '"production"' },
      });
      Object.keys(metafile.inputs).filter((f) => !f.includes('node_modules') && !f.startsWith('raw:')).forEach((f) => this.addWatchFile(resolve(f)));
      return `export default ${JSON.stringify(outputFiles[0].text)};`;
    },
  };
}
