// Pure timeline math for the hero particle journey. No DOM, no React.
// Scroll progress p in [0,1] drives the camera from Z_NEAR to Z_FAR.
import { Z_NEAR, Z_FAR } from './heroParticles';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (v: number, from: number, to: number) => clamp01((v - from) / (to - from));

/** Total scroll length of the pinned section, in vh (100vh stage + travel). */
export const SCROLL_VH = 620;

/** Per-frame easing factor: current += (target - current) * LERP_K. */
export const LERP_K = 0.085;

/** Camera world-z at scroll progress p. */
export function progressToCameraZ(p: number): number {
  const t = clamp01(p);
  return Z_NEAR + (Z_FAR - Z_NEAR) * t;
}

/** Opening headline over the atom; fades as the journey starts. */
export function headlineOpacity(p: number): number {
  return 1 - ramp(p, 0.04, 0.14);
}

/** Finale headline + CTAs over the final galaxy; fades in near the end. */
export function finaleOpacity(p: number): number {
  return ramp(p, 0.86, 0.96);
}
