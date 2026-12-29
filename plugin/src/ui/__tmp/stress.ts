import cases from './cases.json';
import { createRenderer } from '../render/renderer';
import { runInFrame } from '../render/frame';
export async function stress() {
  const r = createRenderer(runInFrame);
  const get = (f: any, q: any) => new Promise<any>((res) => { const chk = () => { const s = r.get(f, q); if (s.status !== 'loading') { un(); res(s); } }; const un = r.subscribe(chk); chk(); });
  document.body.innerHTML = '<div id=g style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#eee;height:100vh;overflow:auto;align-content:flex-start"></div>';
  const t = performance.now(); const out: string[] = [];
  await Promise.all((cases as any[]).map(async ([n, f, q], i) => {
    const s = await get(f, q); const d = document.createElement('div');
    d.style.cssText = `background:#fff;padding:4px;font:11px sans-serif;max-width:270px;order:${i}`; d.innerHTML = `<div>${n}</div>`;
    if (s.status === 'ready') for (const p of ['all', 'text']) { if (p === 'text' && !/shadcn|module/.test(n)) continue; const im = new Image(); im.src = s.snapshot.images[p]; d.append(im); }
    document.getElementById('g')!.append(d);
    out[i] = `${n}: ${s.status === 'ready' ? `${s.snapshot.width.toFixed(1)}x${s.snapshot.height.toFixed(1)} ${Math.round(s.snapshot.images.all.length / 1024)}KB ${s.snapshot.notes.join('|')}` : s.reason}`;
  }));
  return [`${Math.round(performance.now() - t)}ms`, ...out].join('\n');
}

export async function repeat(match: string, n: number) {
  const [, f, q] = (cases as any[]).find((c) => c[0] === match);
  const { bundleComponent } = await import('../../core/webrender/bundle');
  const out: string[] = [];
  for (let i = 0; i < n; i++) { const s: any = await runInFrame({ bundle: bundleComponent(f, q.file), request: q }); out.push(s.ok ? `${s.snapshot.width}x${s.snapshot.height}` : s.reason); }
  return out.join(', ');
}
