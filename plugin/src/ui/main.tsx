import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './index.css';
import { App } from './App';
import type { AppProps } from './App';
import { createPluginBridge } from './bridge';
import { runInFrame } from './render/frame';

const root = document.getElementById('root');
const standalone = window.parent === window;

/** `npm run dev` in a browser runs on sample data; the plugin talks to Figma. */
async function appProps(): Promise<AppProps> {
  if (!(import.meta.env.DEV && standalone)) return { bridge: createPluginBridge(), runCode: runInFrame };
  const [{ createMockBridge }, { DEMO_SCENE }, { sampleFolders }, { browserStore }] = await Promise.all([import('./dev/mockMain'), import('./dev/demoScene'), import('./dev/demoCode'), import('./dev/browserStore')]);
  return { bridge: createMockBridge(undefined, DEMO_SCENE, browserStore(localStorage)), samples: sampleFolders, runCode: runInFrame };
}
if (!root) throw new Error('Missing #root element');

void appProps().then((props) =>
  createRoot(root).render(
    <StrictMode>
      <App {...props} />
    </StrictMode>,
  ),
);
