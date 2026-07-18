# Hero "Every Scale of Science" Scroll Journey — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static home-page hero with a pinned, scroll-scrubbed zoom journey through six AI-generated scenes (atom → cell → human → Earth → solar system → galaxy), each captioned with a statement tied to a real club group, ending on the club tagline + CTAs.

**Architecture:** A pure, unit-tested timeline module (`heroTimeline.ts`) maps scroll progress to per-layer scale/opacity/blur and caption opacities. A client component (`HeroJourney.tsx`) pins a viewport-height stage with CSS `position: sticky` inside a tall wrapper and applies timeline output imperatively in a rAF-throttled scroll listener (no per-frame React state). Images are pre-generated, then graded to a brand duotone and compressed by a one-shot sharp script. Static/reduced-motion/no-JS fallbacks render a plain hero identical in layout to the current one.

**Tech Stack:** Next.js 15 (static export, `output: 'export'`, `images.unoptimized`), React 19, CSS Modules. New devDependencies only: `vitest` (timeline tests), `sharp` (image grading script). **No new runtime dependencies.**

**Spec:** `docs/superpowers/specs/2026-07-18-hero-scale-journey-design.md`

## Global Constraints

- Static export site: no server features, no `next/image` optimization — pre-built files in `public/` only.
- No new runtime dependencies. devDependencies allowed: `vitest`, `sharp`.
- Brand palette (exact): ink `#10192e` (rgb 16,25,46), paper `#fdfdfc` (rgb 253,253,252), accent `#1b4dff` (rgb 27,77,255).
- Animation uses compositor-friendly props only: `transform` and `opacity`; `filter: blur()` only near transition midpoints, layers with opacity ≈ 0 get `visibility: hidden`.
- Total weight of the six delivered scene images: **150–250 KB** (AVIF; WebP fallbacks may push total repo weight higher but AVIF set must be ≤ 250 KB).
- `prefers-reduced-motion: reduce` → no pin, no zoom: static hero with the **galaxy** frame.
- No-JS / pre-hydration → static hero with the **atom** frame (this is the SSR output).
- Exact copy: headline `Sparking a supernova of scientific breakthroughs.`; finale title `Sparking a supernova of scientific breakthroughs in the age of AI.`; CTAs `Explore Groups` → `/groups` and `National Astro Bowl` → `/competitions`.
- One `<h1>` per page: the scene-1 headline is the `<h1>`; the finale title is a styled `<p>`.
- AI-generated source PNGs live in `public/images/hero-src/` and are **gitignored** (regenerable from prompts in this plan); only graded outputs in `public/images/hero/` are committed.

## File Structure

- `components/home/heroTimeline.ts` — pure math: progress→z, per-layer style, caption/headline/finale opacities. No DOM, no React.
- `components/home/heroTimeline.test.ts` — vitest unit tests for the above.
- `components/home/heroScenes.ts` — scene content data (image basenames, alt text, scale markers, statements, group names, links).
- `components/home/HeroJourney.tsx` — client component: mode switching (static/reduced/journey), sticky stage, scroll driver, markup.
- `components/home/HeroJourney.module.css` — all journey styles incl. grain + scrim.
- `components/home/Hero.tsx` — becomes a thin wrapper rendering `HeroJourney` (home page import stays unchanged).
- `scripts/grade-hero.mjs` — sharp script: source PNG → 1600px → grayscale → duotone LUT → AVIF + WebP.
- `public/images/hero-src/scene-{1..6}.png` — generated sources (gitignored).
- `public/images/hero/scene-{1..6}.avif|.webp` — committed deliverables.
- Deleted at the end: `components/home/Hero.module.css` (old hero styles); `public/images/hero.jpg` stays (out of scope).

---

### Task 1: Timeline math module (vitest + TDD)

**Files:**
- Modify: `package.json` (add `vitest` devDependency + `test` script)
- Test: `components/home/heroTimeline.test.ts`
- Create: `components/home/heroTimeline.ts`

**Interfaces:**
- Consumes: nothing (pure module).
- Produces (Task 4 relies on these exact exports):
  - `SCENE_COUNT: 6`, `Z_MAX: 5.5`
  - `progressToZ(p: number): number` — clamps p to [0,1], returns z ∈ [0, 5.5]
  - `layerStyle(i: number, z: number): { scale: number; opacity: number; blur: number }`
  - `headlineOpacity(z: number): number`
  - `captionOpacity(i: number, z: number): number` (i = scene index 1..5; returns 0 for i = 0)
  - `finaleOpacity(z: number): number`

Timeline model: `z` is the continuous zoom position; scene `i` (0-indexed) is exactly framed at `z = i`. Zoom-out means every layer *shrinks* as z grows: `scale_i = 6^(i − z)` (scene i is 6× blown-up one step before its moment, 1× at its moment, 1/6× one step after). Zooming stops at z = 5 (galaxy framed); the remaining z ∈ [5, 5.5] swaps the galaxy caption for the finale block.

- [ ] **Step 1: Install vitest and add test script**

```bash
npm install -D vitest
```

Then in `package.json` add to `"scripts"`:

```json
"test": "vitest run"
```

- [ ] **Step 2: Write the failing tests**

Create `components/home/heroTimeline.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import {
  SCENE_COUNT, Z_MAX, progressToZ, layerStyle,
  headlineOpacity, captionOpacity, finaleOpacity,
} from './heroTimeline';

describe('progressToZ', () => {
  it('maps [0,1] to [0, Z_MAX] and clamps', () => {
    expect(progressToZ(0)).toBe(0);
    expect(progressToZ(1)).toBe(Z_MAX);
    expect(progressToZ(-1)).toBe(0);
    expect(progressToZ(2)).toBe(Z_MAX);
    expect(progressToZ(0.5)).toBeCloseTo(Z_MAX / 2);
  });
});

describe('layerStyle', () => {
  it('renders scene i exactly framed at z = i', () => {
    for (let i = 0; i < SCENE_COUNT; i++) {
      const s = layerStyle(i, i);
      expect(s.scale).toBeCloseTo(1);
      expect(s.opacity).toBeCloseTo(1);
      expect(s.blur).toBeCloseTo(0);
    }
  });

  it('shrinks layers as z grows (zoom-out)', () => {
    expect(layerStyle(0, 0.5).scale).toBeCloseTo(6 ** -0.5);
    expect(layerStyle(1, 0.5).scale).toBeCloseTo(6 ** 0.5);
  });

  it('shows only the atom at z = 0', () => {
    expect(layerStyle(0, 0).opacity).toBeCloseTo(1);
    for (let i = 1; i < SCENE_COUNT; i++) {
      expect(layerStyle(i, 0).opacity).toBe(0);
    }
  });

  it('fades a layer fully out one step past its moment', () => {
    expect(layerStyle(0, 1).opacity).toBeCloseTo(0);
    expect(layerStyle(2, 3).opacity).toBeCloseTo(0);
  });

  it('keeps the galaxy at scale 1 and opaque through the finale tail', () => {
    const s = layerStyle(SCENE_COUNT - 1, Z_MAX);
    expect(s.scale).toBeCloseTo(1);
    expect(s.opacity).toBeCloseTo(1);
  });

  it('blurs only mid-transition', () => {
    expect(layerStyle(0, 0.5).blur).toBeGreaterThan(2);
    expect(layerStyle(0, 0).blur).toBeCloseTo(0);
    expect(layerStyle(5, 5.25).blur).toBeCloseTo(0); // no blur in the finale tail
  });
});

describe('text opacities', () => {
  it('headline: fully visible at load, gone by z = 0.5', () => {
    expect(headlineOpacity(0)).toBe(1);
    expect(headlineOpacity(0.5)).toBe(0);
  });

  it('captions peak at their scene moment and vanish mid-transition', () => {
    for (let i = 1; i < SCENE_COUNT; i++) {
      expect(captionOpacity(i, i)).toBe(1);
      expect(captionOpacity(i, i - 0.5)).toBe(0);
      expect(captionOpacity(i, i + 0.5)).toBe(0);
    }
  });

  it('scene 0 has no caption (it uses the headline)', () => {
    expect(captionOpacity(0, 0)).toBe(0);
  });

  it('galaxy caption yields to the finale', () => {
    expect(captionOpacity(5, 5)).toBe(1);
    expect(captionOpacity(5, 5.2)).toBe(0);
    expect(finaleOpacity(5.1)).toBe(0);
    expect(finaleOpacity(Z_MAX)).toBe(1);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run components/home/heroTimeline.test.ts`
Expected: FAIL — `Cannot find module './heroTimeline'` (or equivalent resolution error).

- [ ] **Step 4: Implement the module**

Create `components/home/heroTimeline.ts`:

```ts
// Pure scroll-timeline math for the hero zoom journey. z is the continuous
// zoom position: scene i (0-indexed) is exactly framed at z = i. Zooming
// stops at z = SCENE_COUNT - 1; the tail up to Z_MAX swaps captions only.

export const SCENE_COUNT = 6;
export const Z_MAX = 5.5;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function progressToZ(p: number): number {
  return clamp01(p) * Z_MAX;
}

export type LayerStyle = { scale: number; opacity: number; blur: number };

export function layerStyle(i: number, z: number): LayerStyle {
  const zs = Math.min(z, SCENE_COUNT - 1);
  const scale = 6 ** (i - zs);

  const fadeIn = i === 0 ? 1 : clamp01((z - (i - 1)) / 0.4);
  const fadeOut = i === SCENE_COUNT - 1 ? 1 : 1 - clamp01((z - (i + 0.45)) / 0.55);
  const opacity = fadeIn * fadeOut;

  // Triangle wave peaking mid-transition; zero once zooming has stopped.
  const frac = zs - Math.floor(zs);
  const tri = z >= SCENE_COUNT - 1 ? 0 : 1 - Math.abs(2 * frac - 1);
  const blur = 5 * tri * tri;

  return { scale, opacity, blur };
}

export function headlineOpacity(z: number): number {
  return clamp01((0.5 - z) / 0.35);
}

export function captionOpacity(i: number, z: number): number {
  if (i === 0) return 0;
  const rise = clamp01((z - (i - 0.25)) / 0.15);
  const fall =
    i === SCENE_COUNT - 1
      ? clamp01((5.15 - z) / 0.15)
      : clamp01((i + 0.25 - z) / 0.15);
  return Math.min(rise, fall);
}

export function finaleOpacity(z: number): number {
  return clamp01((z - 5.2) / 0.3);
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run components/home/heroTimeline.test.ts`
Expected: PASS (all tests).

Note: `layerStyle(0, 1).opacity` = `1 - clamp01((1 - 0.45)/0.55)` = 0 ✓; `layerStyle(2, 3)` same shape ✓.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json components/home/heroTimeline.ts components/home/heroTimeline.test.ts
git commit -m "feat: hero zoom-journey timeline math with unit tests"
```

---

### Task 2: Scene content data

**Files:**
- Create: `components/home/heroScenes.ts`

**Interfaces:**
- Consumes: nothing.
- Produces (Task 4 relies on this exact shape):

```ts
export type HeroScene = {
  id: string;       // stable key
  image: string;    // public path WITHOUT extension, e.g. '/images/hero/scene-1'
  alt: string;      // used on scene 1 (LCP img) and static fallbacks
  marker: string;   // scale marker, e.g. '10⁻⁵ m'
  statement: string;
  groups: string;   // display line naming the club group(s)
  href: string;     // caption link target
};
export const heroScenes: HeroScene[]; // length 6, index order = zoom order
```

- [ ] **Step 1: Create the data module**

Create `components/home/heroScenes.ts`:

```ts
export type HeroScene = {
  id: string;
  image: string; // public path without extension; .avif/.webp appended at render
  alt: string;
  marker: string;
  statement: string;
  groups: string;
  href: string;
};

export const heroScenes: HeroScene[] = [
  {
    id: 'atom',
    image: '/images/hero/scene-1',
    alt: 'Stylized illustration of an atom with glowing nucleus and electron orbits',
    marker: '10⁻⁹ m',
    statement: 'Rewriting the code of life.',
    groups: 'Genome Editing & Genetic Engineering',
    href: '/groups',
  },
  {
    id: 'cell',
    image: '/images/hero/scene-2',
    alt: 'Stylized illustration of a living cell with organelles',
    marker: '10⁻⁵ m',
    statement: 'A world in every cell — biology, longevity, and AI-driven discovery.',
    groups: 'Bio Agents · Anti-Aging Research Group',
    href: '/groups',
  },
  {
    id: 'human',
    image: '/images/hero/scene-3',
    alt: 'Stylized illustration of a young scientist at a telescope',
    marker: '10⁰ m',
    statement: 'How minds work, and how we engineer medicine for them.',
    groups: 'Psychology · Biomedical Engineering · AI Life Guardian',
    href: '/groups',
  },
  {
    id: 'earth',
    image: '/images/hero/scene-4',
    alt: 'Stylized illustration of Earth seen from orbit',
    marker: '10⁷ m',
    statement: 'One changing planet, from core to atmosphere.',
    groups: 'Earth Science Club · Climate Change Task Force',
    href: '/groups',
  },
  {
    id: 'orbit',
    image: '/images/hero/scene-5',
    alt: 'Stylized illustration of the solar system with a rocket trail',
    marker: '10¹² m',
    statement: 'Reaching for orbit and beyond.',
    groups: 'Young Aerospace Engineers Society',
    href: '/groups',
  },
  {
    id: 'galaxy',
    image: '/images/hero/scene-6',
    alt: 'Stylized illustration of a spiral galaxy',
    marker: '10²¹ m',
    statement: 'Stars, galaxies, and the physics between them.',
    groups: 'Astrophysics Club',
    href: '/groups',
  },
];
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/home/heroScenes.ts
git commit -m "feat: hero journey scene data mapped to club groups"
```

---

### Task 3: Scene images — generation + duotone grading pipeline

**Files:**
- Create: `public/images/hero-src/scene-{1..6}.png` (gitignored sources)
- Create: `scripts/grade-hero.mjs`
- Create: `public/images/hero/scene-{1..6}.avif` and `.webp` (committed)
- Modify: `.gitignore` (add `public/images/hero-src/`)
- Modify: `package.json` (add `sharp` devDependency)

**Interfaces:**
- Consumes: nothing.
- Produces: the 12 files under `public/images/hero/` whose basenames Task 2 already references (`/images/hero/scene-N` + `.avif`/`.webp`).

Because every frame is graded to the same duotone LUT afterward, the generator only needs to deliver consistent *composition and texture*, not consistent color.

- [ ] **Step 1: Gitignore the sources and install sharp**

Append to `.gitignore` (create the file if it does not exist):

```
public/images/hero-src/
```

```bash
npm install -D sharp
mkdir -p public/images/hero-src
```

- [ ] **Step 2: Generate the six source images**

Use the image-generation tooling available in the execution environment. Requirements for every image: **2048×2048 PNG**, painterly scientific-illustration style, strong tonal range (grading collapses color to luminance — contrast is what survives), no text or lettering anywhere, and the previous scene's subject embedded as a small detail (~1/6 of frame width) at the exact center. Save as `public/images/hero-src/scene-N.png`.

Prompts (one per scene):

1. `Painterly scientific illustration, square: a single atom with a glowing nucleus and elegant elliptical electron orbit rings, filling the frame, centered. Soft volumetric light, deep tonal contrast between dark background and luminous subject, visible brush texture. No text.`
2. `Painterly scientific illustration, square: the interior of a living cell with translucent organelles and a large round nucleus at the exact center. Inside the nucleus core, a tiny bright glowing speck about one sixth of the frame wide. Soft light, deep tonal contrast, visible brush texture. No text.`
3. `Painterly illustration, square: a young scientist seen from behind at a telescope under a night sky, composed so a small luminous circular detail (the telescope eyepiece lens glow) sits at the exact center of the frame, about one sixth of the frame wide. Strong tonal contrast, visible brush texture. No text.`
4. `Painterly scientific illustration, square: planet Earth seen from orbit with a crescent terminator line, and at the exact center a soft glowing point of city light on the night side, about one sixth of the frame wide. Deep space background, strong tonal contrast, visible brush texture. No text.`
5. `Painterly scientific illustration, square: a wide solar-system vista with faint planetary orbit lines and a thin rocket launch trail, Earth as a small bright sphere at the exact center of the frame, about one sixth of the frame wide. Strong tonal contrast, visible brush texture. No text.`
6. `Painterly scientific illustration, square: a grand spiral galaxy seen at a slight angle, with one small distinct bright star point at the exact center of the frame. Deep tonal contrast between dark space and luminous arms, visible brush texture. No text.`

After generating, review each pair (N, N+1): scale image N down to ~1/6 and imagine it at the center of N+1 — the shapes/brightness should roughly correspond. Regenerate any frame whose center detail badly mismatches (a soft mismatch is fine; the transition blur hides it).

- [ ] **Step 3: Write the grading script**

Create `scripts/grade-hero.mjs`:

```js
// Grades hero-src PNGs into the brand duotone and emits AVIF + WebP.
// Duotone LUT: shadows -> ink, highlights -> paper, midtones pulled toward accent.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const INK = [16, 25, 46];      // #10192e
const PAPER = [253, 253, 252]; // #fdfdfc
const ACCENT = [27, 77, 255];  // #1b4dff
const SIZE = 1600;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const lut = Array.from({ length: 256 }, (_, v) => {
  const t = v / 255;
  const base = mix(INK, PAPER, t);
  const pull = Math.sin(Math.PI * t) * 0.18;
  return mix(base, ACCENT, pull).map(Math.round);
});

async function grade(n) {
  const { data, info } = await sharp(`public/images/hero-src/scene-${n}.png`)
    .resize(SIZE, SIZE, { fit: 'cover' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = info.width * info.height;
  const out = Buffer.alloc(px * 3);
  for (let i = 0; i < px; i++) {
    const [r, g, b] = lut[data[i * info.channels]];
    out[i * 3] = r;
    out[i * 3 + 1] = g;
    out[i * 3 + 2] = b;
  }

  const graded = sharp(out, {
    raw: { width: info.width, height: info.height, channels: 3 },
  });
  await graded.clone().avif({ quality: 50 }).toFile(`public/images/hero/scene-${n}.avif`);
  await graded.webp({ quality: 72 }).toFile(`public/images/hero/scene-${n}.webp`);
  console.log(`scene-${n} graded`);
}

await mkdir('public/images/hero', { recursive: true });
for (let n = 1; n <= 6; n++) await grade(n);
```

- [ ] **Step 4: Run the script and check the weight budget**

```bash
node scripts/grade-hero.mjs
ls -la public/images/hero/
du -ch public/images/hero/*.avif | tail -1
```

Expected: 12 files (6 AVIF + 6 WebP); AVIF total ≤ 250 KB. If over budget, drop `avif({ quality: 50 })` to 45 and rerun. Visually open one graded file and confirm it reads as navy-ink-on-paper with a subtle blue cast in midtones.

- [ ] **Step 5: Commit**

```bash
git add .gitignore package.json package-lock.json scripts/grade-hero.mjs public/images/hero/
git commit -m "feat: hero scene images with duotone grading pipeline"
```

---

### Task 4: HeroJourney component + integration

**Files:**
- Create: `components/home/HeroJourney.tsx`
- Create: `components/home/HeroJourney.module.css`
- Modify: `components/home/Hero.tsx` (becomes a thin wrapper)
- Delete: `components/home/Hero.module.css`

**Interfaces:**
- Consumes: everything Tasks 1–3 produced — `heroTimeline` exports (`SCENE_COUNT`, `progressToZ`, `layerStyle`, `headlineOpacity`, `captionOpacity`, `finaleOpacity`), `heroScenes` array, `/images/hero/scene-N.{avif,webp}` files, plus existing `Button` (`href`, `variant`, `arrow` props) and global CSS classes `container`, `kicker`, `muted`.
- Produces: `HeroJourney` default-export React component; `Hero.tsx` keeps its default export so `app/page.tsx` is untouched.

Behavior summary: SSR + first client render = `static` mode (atom frame, headline, sub, CTAs — same layout as today's hero → no-JS fallback and clean LCP). On mount: `prefers-reduced-motion` → `reduced` mode (same markup, galaxy frame); otherwise `journey` mode (560vh wrapper, sticky 100dvh stage, imperative style updates from the timeline module — no React state per frame).

- [ ] **Step 1: Create the CSS module**

Create `components/home/HeroJourney.module.css`:

```css
/* ---------- static / reduced-motion fallback (mirrors the old hero) ---------- */
.staticHero {
  position: relative;
  min-height: min(82vh, 780px);
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}
.staticBg { position: absolute; inset: 0; }
.staticBg img { width: 100%; height: 100%; object-fit: cover; }
.staticInner { position: relative; z-index: 20; padding-block: 96px 72px; }
.staticInner h1 { max-width: 800px; }
.sub { max-width: 560px; font-size: 1.1rem; }
.ctas { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 32px; }

/* ---------- shared ---------- */
.scrim {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(253, 253, 252, 0.92) 0%,
    rgba(253, 253, 252, 0.55) 22%,
    rgba(253, 253, 252, 0.08) 55%,
    rgba(253, 253, 252, 0) 100%
  );
}

/* ---------- journey ---------- */
.journey { position: relative; height: 560vh; }
@media (max-width: 700px) { .journey { height: 430vh; } }

.stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

.layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transform-origin: 50% 50%;
  will-change: transform, opacity;
}
.layer:first-child { opacity: 1; visibility: visible; }
.layer img { width: 100%; height: 100%; object-fit: cover; }

/* Fixed screen-space grain: sits over the zooming layers, never scales with them. */
.grain {
  position: absolute;
  inset: 0;
  z-index: 12;
  pointer-events: none;
  opacity: 0.06;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
  background-size: 160px 160px;
}

/* ---------- text blocks ---------- */
.headline,
.caption,
.finale {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--container);
  padding: 0 24px 64px;
  z-index: 20;
  box-sizing: border-box;
}
.headline h1 { max-width: 800px; }
.hint { color: var(--muted); font-size: 0.85rem; margin: 24px 0 0; }

.caption {
  opacity: 0;
  pointer-events: none;
  display: block;
  text-decoration: none;
  color: var(--ink);
}
.statement {
  font-family: var(--font-display);
  font-weight: 900;
  line-height: 1.15;
  font-size: clamp(1.6rem, 3.6vw, 2.6rem);
  max-width: 700px;
  margin: 0 0 8px;
}
.groups { color: var(--muted); font-size: 0.9rem; }

.finale { opacity: 0; pointer-events: none; }
.finaleTitle {
  font-family: var(--font-display);
  font-weight: 900;
  line-height: 1.1;
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  max-width: 800px;
  margin: 0 0 0.5em;
}
```

- [ ] **Step 2: Create the component**

Create `components/home/HeroJourney.tsx`:

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Button from '@/components/Button';
import { heroScenes } from './heroScenes';
import {
  SCENE_COUNT,
  progressToZ,
  layerStyle,
  headlineOpacity,
  captionOpacity,
  finaleOpacity,
} from './heroTimeline';
import styles from './HeroJourney.module.css';

type Mode = 'static' | 'reduced' | 'journey';

function ScenePicture({ base, alt, eager = false }: { base: string; alt: string; eager?: boolean }) {
  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" />
      <img
        src={`${base}.webp`}
        alt={alt}
        loading={eager ? 'eager' : undefined}
        fetchPriority={eager ? 'high' : undefined}
      />
    </picture>
  );
}

export default function HeroJourney() {
  const [mode, setMode] = useState<Mode>('static');
  const wrapRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMode(reduced ? 'reduced' : 'journey');
  }, []);

  useEffect(() => {
    if (mode !== 'journey') return;
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;

    const layers = Array.from(stage.querySelectorAll<HTMLElement>('[data-layer]'));
    const captions = Array.from(stage.querySelectorAll<HTMLElement>('[data-caption]'));
    const headline = stage.querySelector<HTMLElement>('[data-headline]');
    const finale = stage.querySelector<HTMLElement>('[data-finale]');

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const z = progressToZ(p);

      layers.forEach((el, i) => {
        const { scale, opacity, blur } = layerStyle(i, z);
        el.style.transform = `scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      });

      const setText = (el: HTMLElement | null, o: number) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      };
      captions.forEach((el) => setText(el, captionOpacity(Number(el.dataset.caption), z)));
      setText(headline, headlineOpacity(z));
      setText(finale, finaleOpacity(z));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode]);

  if (mode !== 'journey') {
    const scene = mode === 'reduced' ? heroScenes[SCENE_COUNT - 1] : heroScenes[0];
    return (
      <section className={styles.staticHero}>
        <div className={styles.staticBg}>
          <ScenePicture base={scene.image} alt={scene.alt} eager />
        </div>
        <div className={styles.scrim} aria-hidden="true" />
        <div className={`container ${styles.staticInner}`}>
          <span className="kicker">For middle &amp; high school scientists</span>
          <h1>Sparking a supernova of scientific breakthroughs.</h1>
          <p className={`muted ${styles.sub}`}>
            The Science Club is a student community exploring biology, physics,
            astronomy, AI, and everything in between — through weekly meetings,
            research groups, and national competitions.
          </p>
          <div className={styles.ctas}>
            <Button href="/groups" arrow>Explore Groups</Button>
            <Button href="/competitions" variant="outline">National Astro Bowl</Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className={styles.journey}>
      <div ref={stageRef} className={styles.stage}>
        {heroScenes.map((s, i) => (
          <div key={s.id} data-layer className={styles.layer} style={{ zIndex: SCENE_COUNT - i }}>
            <ScenePicture base={s.image} alt={i === 0 ? s.alt : ''} eager={i === 0} />
          </div>
        ))}
        <div className={styles.grain} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />

        <div data-headline className={styles.headline}>
          <span className="kicker">
            {heroScenes[0].marker} · {heroScenes[0].statement}
          </span>
          <h1>Sparking a supernova of scientific breakthroughs.</h1>
          <p className={styles.hint} aria-hidden="true">Scroll to zoom out ↓</p>
        </div>

        {heroScenes.map(
          (s, i) =>
            i > 0 && (
              <Link key={s.id} href={s.href} data-caption={i} className={styles.caption}>
                <span className="kicker">{s.marker}</span>
                <p className={styles.statement}>{s.statement}</p>
                <span className={styles.groups}>{s.groups}</span>
              </Link>
            ),
        )}

        <div data-finale className={styles.finale}>
          <span className="kicker">Every scale of science</span>
          <p className={styles.finaleTitle}>
            Sparking a supernova of scientific breakthroughs in the age of AI.
          </p>
          <div className={styles.ctas}>
            <Button href="/groups" arrow>Explore Groups</Button>
            <Button href="/competitions" variant="outline">National Astro Bowl</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Rewire Hero.tsx and delete the old styles**

Replace the entire contents of `components/home/Hero.tsx` with:

```tsx
import HeroJourney from './HeroJourney';

export default function Hero() {
  return <HeroJourney />;
}
```

Then:

```bash
git rm components/home/Hero.module.css
```

- [ ] **Step 4: Typecheck, unit tests, and build**

```bash
npx tsc --noEmit
npm test
npm run build
```

Expected: all pass; `next build` emits the static export to `out/` with no errors. Confirm the home page HTML contains the static-mode hero (atom image + `<h1>`) by checking:

```bash
grep -o 'scene-1.webp' out/index.html | head -1
grep -c '<h1' out/index.html
```

Expected: `scene-1.webp` present; exactly one `<h1>`.

- [ ] **Step 5: Runtime verification**

Run `npm run dev`, open the home page (use the browser/screenshot tooling available; otherwise verify manually) and check:

1. **Load:** atom frame + headline + kicker + scroll hint visible immediately; no layout jump when JS mounts.
2. **Scrub:** scrolling pins the hero and zooms out smoothly through all six scenes; scrolling back up reverses it; captions appear one at a time near each scene's moment (never two at once).
3. **Finale:** galaxy caption gives way to the tagline + both CTA buttons; buttons are clickable (pointer-events on) and navigate to `/groups` and `/competitions`.
4. **After the hero:** continuing to scroll unpins cleanly into the StatBar section.
5. **Reduced motion:** in DevTools, emulate `prefers-reduced-motion: reduce`, reload — static hero with the **galaxy** image, headline, and CTAs; no pinned scroll region.
6. **Mobile:** at 390px-wide viewport the journey still plays (shorter, 430vh) and captions are legible over the scrim.

Fix anything that fails before committing.

- [ ] **Step 6: Commit**

```bash
git add components/home/HeroJourney.tsx components/home/HeroJourney.module.css components/home/Hero.tsx
git commit -m "feat: scroll-scrubbed hero zoom journey from atom to galaxy"
```

---

## Self-Review Notes

- **Spec coverage:** scene sequence + group mapping → Task 2; headline-first text flow, captions, finale → Tasks 1 & 4; zoom-quilt mechanics + pin/scrub → Tasks 1 & 4; duotone + fixed grain + no dithering → Task 3 (LUT script) & Task 4 (`.grain`); reduced-motion/no-JS/mobile fallbacks → Task 4; performance budget + LCP preload → Task 3 Step 4 (budget check) & Task 4 (`fetchPriority="high"` on scene 1, others load post-hydration in journey mode only). Safe-center crops are inherent: images are square with centered subjects, `object-fit: cover` crops symmetrically.
- **Type consistency:** `heroTimeline` export names in Task 1 match Task 4 imports; `HeroScene` fields in Task 2 match Task 4 usage (`image`, `alt`, `marker`, `statement`, `groups`, `href`, `id`).
- **Known judgment calls:** GSAP replaced by sticky + rAF per amended spec; galaxy caption/finale swap handled in the z ∈ [5, 5.5] tail with zooming frozen at z = 5.
