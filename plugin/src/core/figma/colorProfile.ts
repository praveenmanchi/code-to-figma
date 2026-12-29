// Document colour profile at the Figma boundary. In a Display-P3 document, paint and variable colour components
// are P3; specs and compare work in sRGB. Convert P3 → sRGB on read and sRGB → P3 on write.
import { displayP3ToSrgb } from '../units/color';
import { clamp01, linearToSrgb, mulMat3, srgbToLinear, type Mat3, type RGBA, type Vec3 } from '../units/rgba';
import type { ColorProfile } from '../../shared/spec';

// CSS Color 4 matrices (D65).
const LIN_SRGB_TO_XYZ: Mat3 = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
];
const XYZ_TO_LIN_P3: Mat3 = [
  [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
  [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
  [0.03584583024378447, -0.07617238926804182, 0.9568845240076872],
];

/** sRGB (gamma-encoded 0–1) → Display-P3 (gamma-encoded 0–1). sRGB is inside P3, so nothing is clipped. */
export function srgbToDisplayP3(c: RGBA): RGBA {
  const lin: Vec3 = [srgbToLinear(clamp01(c.r)), srgbToLinear(clamp01(c.g)), srgbToLinear(clamp01(c.b))];
  const p3Lin = mulMat3(XYZ_TO_LIN_P3, mulMat3(LIN_SRGB_TO_XYZ, lin));
  return { r: clamp01(linearToSrgb(p3Lin[0])), g: clamp01(linearToSrgb(p3Lin[1])), b: clamp01(linearToSrgb(p3Lin[2])), a: clamp01(c.a) };
}

/** Document colour → sRGB (unchanged unless the document is Display-P3). */
export function documentToSrgb(c: RGBA, profile: ColorProfile | undefined): RGBA {
  return profile === 'DISPLAY_P3' ? displayP3ToSrgb(c) : c;
}

/** sRGB → document colour (unchanged unless the document is Display-P3). */
export function srgbToDocument(c: RGBA, profile: ColorProfile | undefined): RGBA {
  return profile === 'DISPLAY_P3' ? srgbToDisplayP3(c) : c;
}

/** Narrows an unknown documentColorProfile value. */
export function toColorProfile(raw: unknown): ColorProfile | undefined {
  return raw === 'SRGB' || raw === 'DISPLAY_P3' || raw === 'LEGACY' ? raw : undefined;
}
