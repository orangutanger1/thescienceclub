// Pure timeline math for the hero scale journey. No DOM, no React.
//
// `z` is the continuous zoom coordinate: scene i is exactly framed at z = i.
// Scrolling the pinned section sweeps z from 0 to Z_MAX; the tail past the
// last scene holds the galaxy while the finale block fades in.

export const SCENE_COUNT = 9;
export const Z_LAST = SCENE_COUNT - 1;
export const FINALE_TAIL = 0.6;
export const Z_MAX = Z_LAST + FINALE_TAIL;

/** Zoom-out factor between adjacent scenes. */
export const ZOOM_STEP = 3.4;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (v: number, from: number, to: number) =>
  clamp01((v - from) / (to - from));

export function progressToZ(p: number): number {
  return clamp01(p) * Z_MAX;
}

/** Scale of layer i at zoom z: 1 when framed, shrinking as the camera pulls out. */
export function layerScale(i: number, z: number): number {
  return Math.pow(ZOOM_STEP, i - z);
}

/**
 * Opacity of layer i at zoom z. A layer fades in while it is still larger
 * than the frame (the camera is "inside" it), holds while framed, and fades
 * out as it shrinks toward the center of the next scene.
 */
export function layerOpacity(i: number, z: number): number {
  const d = z - i;
  if (d < -1 || d > 1.6) return 0;
  if (d < -0.45) return ramp(d, -1, -0.45);
  if (d <= 0.55) return 1;
  return 1 - ramp(d, 0.55, 1.6);
}

/** The load-time headline over the atom scene. */
export function headlineOpacity(z: number): number {
  return 1 - ramp(z, 0.15, 0.7);
}

/** Caption for scene i (only scenes that define a statement render one). */
export function captionOpacity(i: number, z: number): number {
  const inO = ramp(z, i - 0.35, i - 0.1);
  // The last scene's caption clears out early so the finale never overlaps it.
  const outO =
    i === Z_LAST ? 1 - ramp(z, i + 0.05, i + 0.18) : 1 - ramp(z, i + 0.35, i + 0.6);
  return Math.min(inO, outO);
}

/** Finale tagline + CTAs over the frozen galaxy. */
export function finaleOpacity(z: number): number {
  return ramp(z, Z_LAST + 0.2, Z_LAST + 0.5);
}
