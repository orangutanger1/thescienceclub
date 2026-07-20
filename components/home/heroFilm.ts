// Pure manifest + timeline math for the hero scroll film. No DOM, no React.
// Scroll progress p ∈ [0,1] scrubs one continuous 6-leg film (atom → galaxy).

export interface Leg {
  src: string;
  poster: string;
  /** Relative scroll length of this leg (opening/finale dwell longer). */
  weight: number;
}

export const LEGS: readonly Leg[] = [
  { src: '/hero-film/leg0.mp4', poster: '/hero-film/poster0.webp', weight: 1.35 },
  { src: '/hero-film/leg1.mp4', poster: '/hero-film/poster1.webp', weight: 1 },
  { src: '/hero-film/leg2.mp4', poster: '/hero-film/poster2.webp', weight: 1 },
  { src: '/hero-film/leg3.mp4', poster: '/hero-film/poster3.webp', weight: 1 },
  { src: '/hero-film/leg4.mp4', poster: '/hero-film/poster4.webp', weight: 1 },
  { src: '/hero-film/leg5.mp4', poster: '/hero-film/poster5.webp', weight: 1.35 },
];

export const STATIC_FALLBACK_SRC = LEGS[0].poster;

/** Pinned scroll length in vh. NOT read by CSS - HeroJourney.module.css
 * `.wrap` height must be kept in sync manually. */
export const SCROLL_VH = 760;

/** Easing strength per 60fps-frame, applied time-based in the render loop:
 * alpha = 1 - (1 - LERP_K)^(dt/16.7), current += (target - current) * alpha.
 * Settle-to-0.5% is log(0.005)/log(1-K) 60fps-frames - 0.35 took ~12 (~205ms),
 * which still read as the film trailing the scroll; 0.5 settles in ~8 (~127ms).
 * Measured seek latency is 3-8ms, so the decoder absorbs this fine. */
export const LERP_K = 0.5;

const TOTAL_W = LEGS.reduce((n, l) => n + l.weight, 0);
/** Normalized start fraction of each leg (length 7; last entry = 1). */
const BOUNDS: number[] = (() => {
  const b = [0];
  let acc = 0;
  for (const l of LEGS) { acc += l.weight / TOTAL_W; b.push(acc); }
  b[b.length - 1] = 1;
  return b;
})();

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (v: number, from: number, to: number) => clamp01((v - from) / (to - from));

/** Map scroll progress to (leg index, normalized time within that leg). */
export function progressToFilmTime(p: number): { leg: number; t: number } {
  const q = clamp01(p);
  for (let i = 0; i < LEGS.length; i++) {
    if (q < BOUNDS[i + 1] || i === LEGS.length - 1) {
      const span = BOUNDS[i + 1] - BOUNDS[i];
      return { leg: i, t: Math.min(0.999, span > 0 ? (q - BOUNDS[i]) / span : 0) };
    }
  }
  return { leg: LEGS.length - 1, t: 0.999 };
}

/** Caption i's opacity at progress p. Caption i rides leg i's scroll band:
 * 0 greets on landing and fades out mid-leg; 5 fades in late and holds;
 * 1–4 bell in and out inside their band. */
export function captionOpacity(p: number, i: number): number {
  const q = clamp01(p);
  const span = BOUNDS[i + 1] - BOUNDS[i];
  const local = span > 0 ? (q - BOUNDS[i]) / span : 0;
  if (i === 0) return 1 - ramp(local, 0.45, 0.85);
  if (i === LEGS.length - 1) return ramp(local, 0.45, 0.75);
  if (local < 0 || local > 1) return 0;
  return Math.min(ramp(local, 0.08, 0.3), 1 - ramp(local, 0.72, 0.95));
}

export interface Caption {
  eyebrow: string;
  title: string;
  body: string;
  tags: string[];
}

/** Mid-journey captions, indexed by leg (1–4). Club names verbatim from data/groups.ts. */
export const CAPTIONS: readonly (Caption | null)[] = [
  null, // leg 0: opening headline (JSX in HeroJourney)
  {
    eyebrow: '10⁻⁹ m · the code of life',
    title: "Rewriting life's source.",
    body: 'Our members probe CRISPR, gene therapy, and the biology of aging.',
    tags: ['Genome Editing & Genetic Engineering', 'Bio Agents', 'Anti-Aging Research Group'],
  },
  {
    eyebrow: '10⁻⁵ m · living machinery',
    title: 'Engineering for the living.',
    body: 'From medical devices to AI that safeguards human health.',
    tags: ['Biomedical Engineering Group', 'AI Life Guardian'],
  },
  {
    eyebrow: '10⁷ m · one planet',
    title: 'Science for a changing planet.',
    body: 'Studying Earth systems and the climate that shapes them.',
    tags: ['Earth Science Club', 'Climate Change Task Force'],
  },
  {
    eyebrow: '10¹³ m · reaching for orbit',
    title: 'Built to leave the ground.',
    body: 'Rocketry, spacecraft design, and the engineering of flight.',
    tags: ['Young Aerospace Engineers Society'],
  },
  null, // leg 5: finale (JSX in HeroJourney)
];
