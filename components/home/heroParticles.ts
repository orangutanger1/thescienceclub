// Pure definitions + buffer builder for the hero particle scale-journey.
// No WebGL, no DOM. Deterministic (seeded PRNG) so renders are stable.
//
// The camera flies along +z→−z (dolly "into" the field). Each stage sits at a
// z-plane; as the camera passes through, that stage fills the frame. Stages are
// ordered micro→macro to read as zooming OUT through scales (atom … galaxy).

export interface Stage {
  id: string;
  z: number; // world-z of this stage's center (descending / more negative = later)
  radius: number; // cloud radius in world units
  count: number; // points in this stage
  color: [number, number, number]; // linear 0..1 RGB
  shape: 'sphere' | 'shell' | 'disc' | 'helix';
}

// Ordered near→far along −z. Spacing is uniform (STAGE_GAP) so timeline math is simple.
const STAGE_GAP = 8;
const RAW: Omit<Stage, 'z'>[] = [
  { id: 'atom',    radius: 2.4, count: 1400, color: [0.55, 0.72, 1.0], shape: 'shell' },
  { id: 'molecule',radius: 2.8, count: 1800, color: [0.62, 0.80, 1.0], shape: 'sphere' },
  { id: 'dna',     radius: 3.0, count: 2200, color: [0.70, 0.85, 1.0], shape: 'helix' },
  { id: 'cell',    radius: 3.2, count: 2600, color: [0.80, 0.90, 1.0], shape: 'sphere' },
  { id: 'tissue',  radius: 3.4, count: 2600, color: [0.88, 0.93, 1.0], shape: 'disc' },
  { id: 'earth',   radius: 3.2, count: 3000, color: [0.60, 0.78, 1.0], shape: 'sphere' },
  { id: 'solar',   radius: 4.2, count: 2400, color: [0.85, 0.88, 1.0], shape: 'disc' },
  { id: 'stars',   radius: 5.0, count: 3400, color: [0.92, 0.95, 1.0], shape: 'sphere' },
  { id: 'galaxy',  radius: 5.5, count: 4200, color: [0.80, 0.86, 1.0], shape: 'disc' },
];

export const STAGES: readonly Stage[] = RAW.map((s, i) => ({ ...s, z: -i * STAGE_GAP }));

// Camera travels from just in front of stage 0 to just past the last stage.
export const Z_NEAR = 6; // camera start (in front of atom at z=0)
export const Z_FAR = STAGES[STAGES.length - 1].z - 6; // camera end (past galaxy)

export const STATIC_FALLBACK_SRC = '/images/hero-journey/galaxy.webp';

// Mulberry32 — small deterministic PRNG.
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function placePoint(
  shape: Stage['shape'],
  r: number,
  rng: () => number,
  out: [number, number, number],
) {
  const u = rng();
  const v = rng();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  switch (shape) {
    case 'shell': {
      out[0] = r * Math.sin(phi) * Math.cos(theta);
      out[1] = r * Math.sin(phi) * Math.sin(theta);
      out[2] = r * Math.cos(phi);
      return;
    }
    case 'sphere': {
      const rr = r * Math.cbrt(rng());
      out[0] = rr * Math.sin(phi) * Math.cos(theta);
      out[1] = rr * Math.sin(phi) * Math.sin(theta);
      out[2] = rr * Math.cos(phi);
      return;
    }
    case 'disc': {
      const rr = r * Math.sqrt(rng());
      out[0] = rr * Math.cos(theta);
      out[1] = rr * Math.sin(theta);
      out[2] = (rng() - 0.5) * r * 0.18; // thin
      return;
    }
    case 'helix': {
      const t = rng() * 6 * Math.PI;
      const strand = rng() < 0.5 ? 0 : Math.PI;
      out[0] = (r * 0.5) * Math.cos(t + strand);
      out[1] = (t / (6 * Math.PI) - 0.5) * r * 2;
      out[2] = (r * 0.5) * Math.sin(t + strand);
      return;
    }
  }
}

export function buildField(seed = 1337) {
  const rng = makeRng(seed);
  const total = STAGES.reduce((n, s) => n + s.count, 0);
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const stageIndex = new Float32Array(total);
  const p: [number, number, number] = [0, 0, 0];
  let o = 0;
  STAGES.forEach((s, si) => {
    for (let i = 0; i < s.count; i++) {
      placePoint(s.shape, s.radius, rng, p);
      positions[o * 3] = p[0];
      positions[o * 3 + 1] = p[1];
      positions[o * 3 + 2] = p[2] + s.z;
      colors[o * 3] = s.color[0];
      colors[o * 3 + 1] = s.color[1];
      colors[o * 3 + 2] = s.color[2];
      stageIndex[o] = si;
      o++;
    }
  });
  return { positions, colors, stageIndex, count: total };
}
