import { build, context } from 'esbuild';

// The Figma main thread runs in a restricted JS VM: bundle to one file, down-level syntax.
const options = {
  entryPoints: ['src/main/code.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  target: 'es2017',
  format: 'iife',
  logLevel: 'info',
};
if (process.argv.includes('--watch')) {
  const ctx = await context(options);
  await ctx.watch();
} else {
  await build(options);
}
