// Which pictures a component gets when folders share a mode in Figma.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as specRender from '../../lib/specRender';
import type { FigmaPictures } from '../../render/figmaPictures';
import { demoInput } from '../../testing/demoView';
import { buildView } from '../variables/rows';
import type { ModeColumn } from '../variables/types';
import { galleriesOf } from './pictures';

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(specRender, 'renderSpec').mockResolvedValue({ png: new Uint8Array([1]), width: 1, height: 1, image: {} as ImageData });
});
const figma = { get: () => ({ status: 'failed', reason: 'Not exported.' }), subscribe: () => () => undefined } as unknown as FigmaPictures;

async function labels(share: (columns: readonly ModeColumn[]) => ModeColumn[]): Promise<string[][]> {
  const view = buildView(await demoInput())!;
  const [gallery] = await galleriesOf([{ ...view, columns: share(view.columns) }], { figma });
  return gallery.rows.map((row) => row.map((p) => p.label));
}
const CODE = ['Code · iOS', 'Code · Android', 'Code · Web', 'Code · Shop'];

describe('galleriesOf', () => {
  it('has a picture from Figma above every folder when only some share a mode', async () => {
    const rows = await labels((all) => all.map((c, i) => (i === 3 ? { ...c, modeName: all[0].modeName, figmaPicture: all[0].figmaPicture } : c)));
    expect(rows).toEqual([['Figma · iOS', 'Figma · Android', 'Figma · Web', 'Figma · iOS'], CODE]);
  });
  it('has one picture from Figma when all share a mode', async () => {
    expect(await labels((all) => all.map((c) => ({ ...c, figmaPicture: all[0].figmaPicture })))).toEqual([['Figma'], CODE]);
  });
});
