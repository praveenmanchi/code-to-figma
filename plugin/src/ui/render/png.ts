// PNG bytes of a preview, for the report in Figma.
import type { Picture } from './picture';

const CHUNK = 0x8000;

export function bytesToBase64(bytes: Uint8Array): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) parts.push(String.fromCharCode(...bytes.subarray(i, i + CHUNK)));
  return btoa(parts.join(''));
}

/** The bytes of a PNG that is kept as a data address. */
export function pngBytes(dataUrl: string): Uint8Array {
  const text = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The picture could not be read.'));
    image.src = url;
  });
}

/** Figma takes images up to 4096 px a side. */
const MAX_SIDE = 4096;

/** The whole component with the space around it, as `CodePreview` shows it. */
export async function picturePng({ width, height, pad, images }: Picture, scale = 2): Promise<{ readonly png: Uint8Array; readonly width: number; readonly height: number }> {
  if (!images.all) throw new Error('There is no picture of the whole component.');
  const size = { width: Math.ceil(width) + 2 * pad, height: Math.ceil(height) + 2 * pad };
  const fit = Math.min(scale, MAX_SIDE / size.width, MAX_SIDE / size.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(size.width * fit));
  canvas.height = Math.max(1, Math.round(size.height * fit));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.drawImage(await loadImage(images.all), 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => { canvas.toBlob(resolve, 'image/png'); });
  if (!blob) throw new Error('The picture could not be saved as PNG.');
  return { png: new Uint8Array(await blob.arrayBuffer()), ...size };
}
