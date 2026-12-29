// Running a web component for the preview: what is asked, what is sent to the sandbox, and what comes back.
import type { SpecState } from '../../shared/spec';

/** One look of one component. */
export interface RenderRequest {
  /** Path of the file in its code folder. */
  readonly file: string;
  /** Export name, e.g. "Button". */
  readonly name: string;
  /** Variant props, e.g. { variant: 'primary' }. */
  readonly props: Readonly<Record<string, string>>;
  readonly state: SpecState;
  /** Text to put in it. */
  readonly label: string;
}

export interface CssFile {
  readonly path: string;
  readonly content: string;
}

export interface CompiledModule {
  readonly path: string;
  /** Body of a CommonJS module. */
  readonly code: string;
  /** Import as written → path of the module it means. Packages are left out. */
  readonly links: Readonly<Record<string, string>>;
}

export interface Bundle {
  readonly entry: string;
  readonly modules: readonly CompiledModule[];
  /** Style sheets that apply, in order. Others are only there to be imported by them. */
  readonly styles: readonly string[];
  readonly cssFiles: readonly CssFile[];
  readonly tailwind: boolean;
  /** Tailwind 3 config, when there is one. */
  readonly config?: string;
}

export interface SandboxJob {
  readonly bundle: Bundle;
  readonly request: RenderRequest;
}

/** The whole component, or one layer of it. "outline" is black on nothing, to be used as a mask. */
export type SnapshotPart = 'all' | 'shape' | 'border' | 'text' | 'outline';
export const SNAPSHOT_PARTS: readonly SnapshotPart[] = ['all', 'shape', 'border', 'text', 'outline'];

export interface Snapshot {
  /** Size of the component in px. */
  readonly width: number;
  readonly height: number;
  /** Room around it in the pictures, for shadows and focus rings. */
  readonly pad: number;
  readonly images: Readonly<Record<SnapshotPart, string>>;
  /** What the picture leaves out, as sentences. */
  readonly notes: readonly string[];
}

export type SandboxReply = { readonly ok: true; readonly snapshot: Snapshot } | { readonly ok: false; readonly reason: string };

/** Packages the sandbox has. Everything else a component imports has to be in its folder. */
export const SANDBOX_PACKAGES: readonly string[] = [
  'react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client',
  'class-variance-authority', 'clsx', 'clsx/lite', 'classnames', 'tailwind-merge', '@radix-ui/react-slot',
];

/** A reason to show the drawing instead, written for the user. */
export class RenderProblem extends Error {}
