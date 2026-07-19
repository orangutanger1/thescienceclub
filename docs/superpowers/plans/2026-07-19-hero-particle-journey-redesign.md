# Hero Particle Journey Redesign + Home Cleanups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat-photo hero with a genuine 3D `ogl` particle scale-journey rendered through the existing ink/paper dither, add scale.com-style eased scroll + graceful handoff, replace the groups grid with an orbital clubs ring, and apply global font/color cleanups.

**Architecture:** The hero renders GPU points with `ogl` to an **offscreen canvas** (real perspective → depth + parallax), then feeds that canvas as the source texture into the **existing** `ditherRenderer` (which already accepts an `HTMLCanvasElement` source) to keep the duotone poster look. Scroll sets a *target* camera-z; a RAF loop lerps *current → target* for deceleration. The clubs orbit is a separate DOM/CSS component. Cleanups are mechanical token/copy edits.

**Tech Stack:** Next.js 15 (App Router, static export), React 19, TypeScript, `ogl` (new, ~10 kb), `@paper-design/shaders` (existing dither GLSL), CSS Modules.

## Global Constraints

- **No test runner exists.** Verification for every task = `npx tsc --noEmit` passes AND `npm run build` succeeds. Visual tasks additionally require a dev-server look (`npm run dev`, open `http://localhost:3000`). Pure-math functions are verified with an inline `node -e` assertion shown in the task. Do NOT add a test framework — not in scope.
- **Dependency budget:** only `ogl` may be added. three.js is forbidden without re-approval. If `ogl` blocks a requirement, stop and flag.
- **Dither palette unchanged:** black→ink `#10192e`, white→paper `#fdfdfc`. Only `u_pxSize` / `u_colorSteps` may be retuned.
- **Reduced motion / no-WebGL:** must fall back to the static galaxy poster + headline + CTAs. Never leave a blank hero.
- **CTAs everywhere in the hero:** primary `Explore Groups →` → `/groups`; secondary `Competitions` → `/competitions`. No "National Astro Bowl" text anywhere on the home page.
- **Gray font color value:** `rgb(199,199,199)` exactly.
- **Fonts:** Open Sauce only. No Peace Sans references may remain.
- **Commit after every task.** Conventional Commit messages. End bodies with the Co-Authored-By trailer used in this repo.

---

## File Structure

- `app/fonts.ts` — drop `peaceSans` (modify).
- `app/layout.tsx` — drop `peaceSans` wiring (modify).
- `app/globals.css` — `--font-display` → Open Sauce; `--muted` + band grays → `rgb(199,199,199)` (modify).
- `components/Footer.module.css` — `.legal` gray (modify).
- `app/page.tsx` — remove `AstroBowlBand` (modify).
- `components/home/AstroBowlBand.tsx`, `.module.css` — delete.
- `app/fonts/PeaceSans.woff2` — delete.
- `components/home/CompetitionsStrip.tsx` — header copy (modify).
- `components/home/heroParticles.ts` — **new**: stage definitions + point-cloud buffer builder (pure).
- `components/home/heroTimeline.ts` — **rewrite**: progress→camera-z, per-stage focus, lerp constant, headline/finale opacity, scroll length (pure).
- `components/home/particleRenderer.ts` — **new**: `ogl` renderer drawing points to an offscreen canvas.
- `components/home/ditherRenderer.ts` — retune dither params; source stays an `HTMLCanvasElement` (modify).
- `components/home/HeroJourney.tsx` — **rewrite**: wire offscreen ogl canvas → dither canvas, scroll lerp, minimal text, CTAs, handoff, fallback (modify).
- `components/home/HeroJourney.module.css` — minimal-text + handoff styles (modify).
- `components/home/ClubsOrbit.tsx`, `.module.css` — **new**: orbital ring replacing GroupsPreview.
- `components/home/GroupsPreview.tsx`, `.module.css` — delete.
- `components/home/heroScenes.ts` — delete (replaced by `heroParticles.ts`); keep only `STATIC_FALLBACK_SRC` by moving it into `heroParticles.ts`.
- `package.json` — add `ogl`.

Retired photo assets under `public/images/hero-journey/` are kept only for the static fallback poster (`galaxy.webp`); the rest may be deleted in the final task.

---

## Task 1: Remove Peace Sans → Open Sauce only

**Files:**
- Modify: `app/fonts.ts`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css:10`
- Delete: `app/fonts/PeaceSans.woff2`

**Interfaces:**
- Consumes: nothing.
- Produces: `--font-display` token now resolves to Open Sauce; no `--font-peace` / `peaceSans` symbol remains.

- [ ] **Step 1: Drop the `peaceSans` export**

In `app/fonts.ts`, delete the entire `peaceSans` block so only `openSauce` remains:

```ts
import localFont from 'next/font/local';

export const openSauce = localFont({
  src: [
    { path: './fonts/OpenSauceOne-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/OpenSauceOne-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/OpenSauceOne-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-sauce',
  display: 'swap',
});
```

- [ ] **Step 2: Remove `peaceSans` from layout**

In `app/layout.tsx`, change the import and the `<html>` className. Find:

```tsx
import { openSauce, peaceSans } from './fonts';
```
Replace with:
```tsx
import { openSauce } from './fonts';
```
Then find the `<html>` tag (line ~21):
```tsx
    <html lang="en" className={`${openSauce.variable} ${peaceSans.variable}`}>
```
Replace with:
```tsx
    <html lang="en" className={openSauce.variable}>
```

- [ ] **Step 3: Collapse `--font-display` to Open Sauce**

In `app/globals.css`, line 10, find:
```css
  --font-display: var(--font-peace), 'Arial Black', sans-serif;
```
Replace with:
```css
  --font-display: var(--font-sauce), system-ui, sans-serif;
```

- [ ] **Step 4: Delete the font asset**

```bash
git rm app/fonts/PeaceSans.woff2
```

- [ ] **Step 5: Verify no references remain**

Run:
```bash
grep -rniE 'peace|font-peace|PeaceSans' app components && echo "FOUND — fix" || echo "clean"
```
Expected: `clean`

- [ ] **Step 6: Typecheck + build**

Run:
```bash
npx tsc --noEmit && npm run build
```
Expected: both succeed, no type errors, no missing-font errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
refactor: remove Peace Sans, use Open Sauce for display type

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Gray fonts → `rgb(199,199,199)`

**Files:**
- Modify: `app/globals.css:6,77`
- Modify: `components/Footer.module.css:8`

**Interfaces:**
- Consumes: nothing.
- Produces: all gray body/muted/legal text renders `rgb(199,199,199)`.

- [ ] **Step 1: Recolor the muted token**

In `app/globals.css`, line 6, find:
```css
  --muted: #6b7280;
```
Replace with:
```css
  --muted: rgb(199, 199, 199);
```

- [ ] **Step 2: Recolor the band muted gray**

In `app/globals.css`, line 77, find:
```css
.band .muted { color: #aab2c5; }
```
Replace with:
```css
.band .muted { color: rgb(199, 199, 199); }
```

- [ ] **Step 3: Recolor footer legal gray**

In `components/Footer.module.css`, line 8, find:
```css
.legal { margin-top: 48px; font-size: 0.8rem; color: #aab2c5; }
```
Replace with:
```css
.legal { margin-top: 48px; font-size: 0.8rem; color: rgb(199, 199, 199); }
```

- [ ] **Step 4: Confirm no other gray font values linger**

Run:
```bash
grep -rniE '#6b7280|#aab2c5' app components && echo "FOUND — recolor" || echo "clean"
```
Expected: `clean`. (Note: `#8fa8ff` blue, `#fff`, `--hairline` borders, and `rgba(253,253,252,…)` paper-on-ink are intentionally left.)

- [ ] **Step 5: Build**

Run: `npm run build`
Expected: success.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
style: set gray font color to rgb(199,199,199)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: Remove the National Astro Bowl band

**Files:**
- Modify: `app/page.tsx`
- Delete: `components/home/AstroBowlBand.tsx`, `components/home/AstroBowlBand.module.css`

**Interfaces:**
- Consumes: nothing.
- Produces: home page renders without the Astro Bowl band.

- [ ] **Step 1: Remove the import and usage**

In `app/page.tsx`, delete the import line:
```tsx
import AstroBowlBand from '@/components/home/AstroBowlBand';
```
and delete the JSX line inside `<main>`:
```tsx
      <AstroBowlBand />
```

- [ ] **Step 2: Delete the component files**

```bash
git rm components/home/AstroBowlBand.tsx components/home/AstroBowlBand.module.css
```

- [ ] **Step 3: Confirm no dangling references**

Run:
```bash
grep -rni 'AstroBowlBand' app components && echo "FOUND — fix" || echo "clean"
```
Expected: `clean`

- [ ] **Step 4: Typecheck + build**

Run: `npx tsc --noEmit && npm run build`
Expected: success (the `astroBowl` export in `data/competitions.ts` is still used by `/competitions` — leave it).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: remove National Astro Bowl band from home page

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: CompetitionsStrip header copy

**Files:**
- Modify: `components/home/CompetitionsStrip.tsx:12-16`

**Interfaces:**
- Consumes: nothing.
- Produces: strip header no longer says "Train. Compete. Rank." or "Beyond Astro Bowl".

- [ ] **Step 1: Replace the header props**

In `components/home/CompetitionsStrip.tsx`, find:
```tsx
        <SectionHeader
          kicker="Beyond Astro Bowl"
          title="Train. Compete. Rank."
          intro="Preparation programs led by professional educators and experienced high school volunteers."
        />
```
Replace with:
```tsx
        <SectionHeader
          kicker="Competitions"
          title="Train with the best."
          intro="Preparation programs led by professional educators and experienced high school volunteers."
        />
```

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: success.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
copy: replace Train/Compete/Rank competitions header

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Add `ogl` and pin it

**Files:**
- Modify: `package.json`

**Interfaces:**
- Produces: `import { Renderer, Camera, Transform, Geometry, Program, Mesh } from 'ogl'` resolves.

- [ ] **Step 1: Install ogl**

Run:
```bash
npm install ogl@1.0.11
```
(If 1.0.11 is unavailable, install the current latest `ogl` and record the resolved version.)

- [ ] **Step 2: Verify it resolves**

Run:
```bash
node -e "const o=require('ogl'); console.log(typeof o.Renderer==='function' ? 'ok' : 'missing')"
```
Expected: `ok`

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "$(cat <<'EOF'
build: add ogl for hero particle rendering

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: Particle field definitions + buffer builder

Pure module: defines the journey stages and builds flat typed arrays for GPU upload. No WebGL, no DOM — independently verifiable with `node`.

**Files:**
- Create: `components/home/heroParticles.ts`
- Delete: `components/home/heroScenes.ts` (its `STATIC_FALLBACK_SRC` moves here)

**Interfaces:**
- Produces:
  - `STAGES: readonly Stage[]` where `interface Stage { id: string; z: number; radius: number; count: number; color: [number, number, number]; shape: 'sphere' | 'shell' | 'disc' | 'helix' }`.
  - `Z_NEAR: number`, `Z_FAR: number` — camera-z travel bounds (camera starts at `Z_NEAR`, ends at `Z_FAR`; more-negative = deeper).
  - `buildField(seed?: number): { positions: Float32Array; colors: Float32Array; stageIndex: Float32Array; count: number }` — deterministic (seeded PRNG, no `Math.random`).
  - `STATIC_FALLBACK_SRC: string`.

- [ ] **Step 1: Write the module**

Create `components/home/heroParticles.ts`:

```ts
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
```

- [ ] **Step 2: Delete the old scenes module**

```bash
git rm components/home/heroScenes.ts
```

- [ ] **Step 3: Verify the builder is deterministic and well-formed**

Run:
```bash
npx tsx -e "import {buildField,STAGES,Z_NEAR,Z_FAR} from './components/home/heroParticles.ts'; const a=buildField(),b=buildField(); const same=a.positions.every((v,i)=>v===b.positions[i]); const finite=a.positions.every(Number.isFinite); console.log('count',a.count,'deterministic',same,'finite',finite,'stages',STAGES.length,'zrange',Z_NEAR,Z_FAR);"
```
(If `tsx` is unavailable, run `npx tsc --noEmit` for type safety and skip the runtime check.)
Expected: `count 23600 deterministic true finite true stages 9 zrange 6 -70`

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: success. (`heroScenes` is now unreferenced by anything except the hero, which is rewritten in Task 9; if tsc flags a stale import there, that is expected until Task 9 — proceed.)

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: hero particle field definitions and buffer builder

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: Rewrite the timeline math (progress → camera + text opacity)

Pure module. Maps scroll progress `0..1` to camera-z and drives headline/finale fades. Includes the lerp constant and scroll length used by the component.

**Files:**
- Rewrite: `components/home/heroTimeline.ts`

**Interfaces:**
- Consumes: `Z_NEAR`, `Z_FAR`, `STAGES` from `heroParticles.ts`.
- Produces:
  - `progressToCameraZ(p: number): number`
  - `headlineOpacity(p: number): number`
  - `finaleOpacity(p: number): number`
  - `SCROLL_VH: number` — total pinned scroll length in vh (used by the CSS/component).
  - `LERP_K: number` — per-frame lerp factor for scroll easing.

- [ ] **Step 1: Write the module**

Replace the contents of `components/home/heroTimeline.ts` with:

```ts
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
```

- [ ] **Step 2: Verify the mapping endpoints**

Run:
```bash
npx tsx -e "import {progressToCameraZ,headlineOpacity,finaleOpacity} from './components/home/heroTimeline.ts'; import {Z_NEAR,Z_FAR} from './components/home/heroParticles.ts'; console.log('z0',progressToCameraZ(0)===Z_NEAR,'z1',progressToCameraZ(1)===Z_FAR,'head0',headlineOpacity(0)===1,'headEnd',headlineOpacity(1)===0,'fin1',finaleOpacity(1)===1,'fin0',finaleOpacity(0)===0);"
```
Expected: all `true`.

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: success (hero component still references old API until Task 9 — a stale error in `HeroJourney.tsx` is acceptable now).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: hero timeline maps scroll to camera dolly

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: Particle renderer (ogl → offscreen canvas)

Draws the point field with perspective (real depth/parallax) to an **offscreen** canvas. Per-stage alpha fades by camera distance so only the focal scale is bright. Output canvas is later fed to the dither pass.

**Files:**
- Create: `components/home/particleRenderer.ts`

**Interfaces:**
- Consumes: `buildField`, `STAGES` from `heroParticles.ts`.
- Produces:
  - `createParticleRenderer(canvas: HTMLCanvasElement, dpr: number): ParticleRenderer | null`
  - `interface ParticleRenderer { render(cameraZ: number): void; resize(width: number, height: number): void; dispose(): void; }`
  - Draws to `canvas` (an offscreen `document.createElement('canvas')`), which callers read as a texture source.

- [ ] **Step 1: Write the renderer**

Create `components/home/particleRenderer.ts`:

```ts
import { Renderer, Camera, Transform, Geometry, Program, Mesh } from 'ogl';
import { buildField, STAGES } from './heroParticles';

export interface ParticleRenderer {
  render(cameraZ: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const VERT = `#version 300 es
precision highp float;
in vec3 position;
in vec3 color;
in float stageIndex;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uCameraZ;
uniform float uStageZ[9];
uniform float uDpr;
out vec3 vColor;
out float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // Perspective point size: nearer points larger (depth cue).
  float dist = -mv.z;
  gl_PointSize = clamp(140.0 / max(dist, 0.5), 1.0, 9.0) * uDpr;
  // Fade a stage in/out by how close the camera is to its z-plane.
  int si = int(stageIndex + 0.5);
  float sz = uStageZ[si];
  float d = abs(uCameraZ + sz); // camera travels toward -z; sz is negative
  float a = 1.0 - smoothstep(4.0, 12.0, d);
  vColor = color;
  vAlpha = a;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main() {
  // Round, soft points.
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r = dot(uv, uv);
  if (r > 1.0) discard;
  float soft = 1.0 - smoothstep(0.2, 1.0, r);
  float a = vAlpha * soft;
  if (a < 0.01) discard;
  fragColor = vec4(vColor * a, a); // premultiplied for additive blend
}`;

export function createParticleRenderer(
  canvas: HTMLCanvasElement,
  dpr: number,
): ParticleRenderer | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      dpr,
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  gl.clearColor(0.0627, 0.098, 0.1804, 1); // ink navy background
  // Additive glow.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const camera = new Camera(gl, { fov: 45, near: 0.1, far: 300 });
  const scene = new Transform();

  const field = buildField();
  const geometry = new Geometry(gl, {
    position: { size: 3, data: field.positions },
    color: { size: 3, data: field.colors },
    stageIndex: { size: 1, data: field.stageIndex },
  });

  const stageZ = new Float32Array(STAGES.map((s) => s.z));
  const program = new Program(gl, {
    vertex: VERT,
    fragment: FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uCameraZ: { value: 0 },
      uStageZ: { value: stageZ },
      uDpr: { value: dpr },
    },
  });

  const points = new Mesh(gl, { geometry, program, mode: gl.POINTS });
  points.setParent(scene);

  return {
    resize(width, height) {
      renderer.setSize(width / dpr, height / dpr);
      camera.perspective({ aspect: width / height });
    },
    render(cameraZ) {
      camera.position.set(0, 0, cameraZ);
      program.uniforms.uCameraZ.value = cameraZ;
      renderer.render({ scene, camera });
    },
    dispose() {
      const ext = gl.getExtension('WEBGL_lose_context');
      ext?.loseContext();
    },
  };
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: success (aside from the still-stale `HeroJourney.tsx`, fixed in Task 9).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: ogl particle renderer for hero scale journey

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: Retune the dither for particles

The dither renderer already accepts an `HTMLCanvasElement` source — no structural change. Only soften the posterization so particle detail survives.

**Files:**
- Modify: `components/home/ditherRenderer.ts:93-94`

**Interfaces:**
- Unchanged public API: `createDitherRenderer(canvas, pixelRatio)` → `{ render(source: HTMLCanvasElement), resize(w,h), dispose() }`.

- [ ] **Step 1: Soften pixel size and color steps**

In `components/home/ditherRenderer.ts`, find:
```ts
  gl.uniform1f(u('u_pxSize'), 2);
  gl.uniform1f(u('u_colorSteps'), 3);
```
Replace with:
```ts
  gl.uniform1f(u('u_pxSize'), 3);
  gl.uniform1f(u('u_colorSteps'), 6);
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: success (except stale hero, next task).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
tune: lighter dither so particle detail survives

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: Rewire HeroJourney (particle canvas → dither, scroll lerp, text, CTAs, handoff)

The integration task: offscreen ogl canvas → existing dither canvas, RAF scroll lerp for deceleration, minimal text (headline + finale only), new CTAs, graceful pin release, and the static fallback.

**Files:**
- Rewrite: `components/home/HeroJourney.tsx`
- Modify: `components/home/HeroJourney.module.css`

**Interfaces:**
- Consumes: `createParticleRenderer` (Task 8), `createDitherRenderer` (Task 9), `progressToCameraZ`/`headlineOpacity`/`finaleOpacity`/`SCROLL_VH`/`LERP_K` (Task 7), `STATIC_FALLBACK_SRC` (Task 6).
- Produces: the live hero.

- [ ] **Step 1: Rewrite the component**

Replace the contents of `components/home/HeroJourney.tsx` with:

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button';
import styles from './HeroJourney.module.css';
import { STATIC_FALLBACK_SRC } from './heroParticles';
import {
  progressToCameraZ,
  headlineOpacity,
  finaleOpacity,
  LERP_K,
} from './heroTimeline';
import { createParticleRenderer, type ParticleRenderer } from './particleRenderer';
import { createDitherRenderer, type DitherRenderer } from './ditherRenderer';

export default function HeroJourney() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const wrapRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMode('static');
      return;
    }
    const wrap = wrapRef.current;
    const poster = posterRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !poster || !canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const offscreen = document.createElement('canvas');

    const particles = createParticleRenderer(offscreen, dpr);
    const dither = createDitherRenderer(canvas, dpr);
    if (!particles || !dither) {
      setMode('static');
      return;
    }

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let target = 0; // target scroll progress 0..1
    let current = 0; // eased progress

    const syncSize = () => {
      const rect = poster.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      offscreen.width = w;
      offscreen.height = h;
      particles.resize(w, h);
      dither.resize(w, h);
    };

    const setOpacity = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.pointerEvents = o > 0.05 ? 'auto' : 'none';
    };

    const readTarget = () => {
      const vh = window.innerHeight;
      const rect = wrap.getBoundingClientRect();
      const scrollable = rect.height - vh;
      target = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
    };

    const frame = () => {
      rafId = 0;
      if (disposed) return;
      // Ease current toward target (deceleration = the scale.com feel).
      current += (target - current) * LERP_K;
      if (Math.abs(target - current) < 0.0002) current = target;

      particles.render(progressToCameraZ(current));
      dither.render(offscreen);
      setOpacity(headlineRef.current, headlineOpacity(current));
      setOpacity(finaleRef.current, finaleOpacity(current));

      // Graceful handoff: fade + slightly shrink the poster as the pin releases.
      const release = Math.max(0, (current - 0.92) / 0.08);
      poster.style.opacity = String(1 - release * 0.35);
      poster.style.transform = `scale(${1 - release * 0.04})`;

      if (inView) rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!rafId && !disposed) rafId = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      readTarget();
      kick();
    };

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) kick();
    });
    const ro = new ResizeObserver(() => {
      syncSize();
      kick();
    });

    syncSize();
    readTarget();
    current = target;
    io.observe(wrap);
    ro.observe(poster);
    window.addEventListener('scroll', onScroll, { passive: true });
    kick();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      ro.disconnect();
      particles.dispose();
      dither.dispose();
    };
  }, []);

  const isStatic = mode === 'static';

  return (
    <section
      ref={wrapRef}
      className={isStatic ? styles.wrapStatic : styles.wrap}
      aria-label="The Science Club — every scale of science"
    >
      <div className={styles.sticky}>
        <div ref={posterRef} className={styles.poster}>
          {isStatic ? (
            <img className={styles.staticBg} src={STATIC_FALLBACK_SRC} alt="" aria-hidden="true" />
          ) : (
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          )}
          <div className={styles.scrim} aria-hidden="true" />

          <div ref={headlineRef} className={styles.headline}>
            <span className={styles.kicker}>For middle &amp; high school scientists</span>
            <h1 className={styles.title}>Sparking a supernova of scientific breakthroughs.</h1>
            <p className={styles.sub}>
              The Science Club is a student community exploring biology, physics, astronomy,
              AI, and everything in between — through weekly meetings, research groups, and
              national competitions.
            </p>
            <div className={styles.ctas}>
              <Button href="/groups" arrow>Explore Groups</Button>
              <Button href="/competitions" variant="outlineLight">Competitions</Button>
            </div>
            {!isStatic && <span className={styles.hint}>Scroll ↓</span>}
          </div>

          {!isStatic && (
            <div ref={finaleRef} className={styles.finale}>
              <p className={styles.finaleTitle}>
                Sparking a supernova of scientific breakthroughs in the age of AI.
              </p>
              <div className={styles.ctas}>
                <Button href="/groups" arrow>Explore Groups</Button>
                <Button href="/competitions" variant="outlineLight">Competitions</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update the stylesheet**

In `components/home/HeroJourney.module.css`:

Replace the top scroll-length rule (lines 1-4):
```css
/* Scroll length: 100vh stage + ~62vh per zoom unit (Z_MAX = 8.6). */
.wrap {
  height: calc(100vh + 533vh);
}
```
with (keep it in sync with `SCROLL_VH = 620`):
```css
/* Scroll length: pinned stage + camera travel (SCROLL_VH in heroTimeline). */
.wrap {
  height: 620vh;
}
```

Add a transition to `.poster` so the handoff shrink/fade is smooth. Find the `.poster` block and add `transform-origin: center; will-change: transform, opacity;` inside it:
```css
.poster {
  position: absolute;
  inset: clamp(8px, 1.4vw, 18px);
  background: var(--ink);
  border-radius: 14px;
  overflow: hidden;
  transform-origin: center;
  will-change: transform, opacity;
}
```

Remove the now-unused caption/marker/cornerMarker rules (the `.caption`, `.statement`, `.groups`, `.cornerMarker`, and `.marker` selectors at lines ~97-157) since the minimal hero no longer renders them. Delete those blocks; leave `.hint`, `.finale`, `.finaleTitle`, `.headline`, `.title`, `.sub`, `.kicker`, `.ctas`, `.scrim`, `.canvas`, `.staticBg` intact.

Update the mobile media query (lines ~186-194): replace `height: calc(100vh + 430vh);` with `height: 520vh;`.

- [ ] **Step 3: Typecheck + build**

Run: `npx tsc --noEmit && npm run build`
Expected: both succeed with no references to `heroScenes`, `HERO_SCENES`, `progressToZ`, `layerScale`, `layerOpacity`, `captionOpacity`, `ZOOM_STEP`.

- [ ] **Step 4: Visual check**

Run: `npm run dev`, open `http://localhost:3000`. Confirm: hero shows a dithered navy particle field; scrolling flies the camera outward through the stages; motion **eases to a stop** (no snap); headline fades out early, finale + two CTAs fade in near the end; poster gently shrinks/fades as the next section arrives. Toggle OS reduced-motion → static galaxy poster with headline + CTAs. Stop the dev server when done.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: particle hero with eased scroll and graceful handoff

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: Clubs orbit replaces GroupsPreview

Replace the 6-card grid with an orbital ring of all 12 clubs: slow auto-rotation, hover to focus + label, click to visit, center "Explore Groups →" button. Reduced-motion → static ring.

**Files:**
- Create: `components/home/ClubsOrbit.tsx`, `components/home/ClubsOrbit.module.css`
- Modify: `app/page.tsx`
- Delete: `components/home/GroupsPreview.tsx`, `components/home/GroupsPreview.module.css`

**Interfaces:**
- Consumes: `groups` from `@/data/groups` (`{ slug, name, tagline, logo, url? }[]`).
- Produces: `<ClubsOrbit />` rendered on the home page where `<GroupsPreview />` was.

- [ ] **Step 1: Write the orbit component**

Create `components/home/ClubsOrbit.tsx`:

```tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { groups } from '@/data/groups';
import styles from './ClubsOrbit.module.css';

export default function ClubsOrbit() {
  const [hovered, setHovered] = useState<string | null>(null);
  const n = groups.length;

  return (
    <section className={`container section ${styles.wrap}`}>
      <span className="kicker">Research Groups</span>
      <h2 className={styles.heading}>Twelve teams. One mission.</h2>

      <div
        className={styles.orbit}
        style={{ ['--n' as string]: n }}
        data-paused={hovered ? 'true' : 'false'}
      >
        <div className={styles.ring}>
          {groups.map((g, i) => {
            const href = g.url ?? '/groups';
            const external = Boolean(g.url);
            return (
              <Link
                key={g.slug}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                className={styles.node}
                style={{ ['--i' as string]: i }}
                onMouseEnter={() => setHovered(g.slug)}
                onMouseLeave={() => setHovered(null)}
                aria-label={g.name}
              >
                <img className={styles.logo} src={g.logo} alt="" />
                <span
                  className={styles.label}
                  data-show={hovered === g.slug ? 'true' : 'false'}
                >
                  {g.name}
                </span>
              </Link>
            );
          })}
        </div>

        <Link href="/groups" className={styles.center}>
          Explore Groups <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Write the stylesheet**

Create `components/home/ClubsOrbit.module.css`:

```css
.wrap {
  text-align: center;
}
.heading {
  margin-bottom: clamp(32px, 6vw, 64px);
}

/* Orbit stage: a square arena; nodes are placed on a circle of radius --r. */
.orbit {
  position: relative;
  width: min(560px, 88vw);
  aspect-ratio: 1;
  margin-inline: auto;
  --r: min(240px, 38vw);
}

.ring {
  position: absolute;
  inset: 0;
  animation: spin 60s linear infinite;
}
.orbit[data-paused='true'] .ring {
  animation-play-state: paused;
}

.node {
  position: absolute;
  top: 50%;
  left: 50%;
  width: clamp(52px, 12vw, 76px);
  height: clamp(52px, 12vw, 76px);
  margin: calc(clamp(52px, 12vw, 76px) / -2);
  border-radius: 50%;
  background: var(--paper);
  border: 1px solid var(--hairline);
  display: grid;
  place-items: center;
  /* place on circle, then counter-rotate the logo so it stays upright */
  transform: rotate(calc(var(--i) * (360deg / var(--n))))
    translateY(calc(var(--r) * -1));
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.node:hover {
  border-color: var(--accent);
  box-shadow: 0 6px 24px rgba(27, 77, 255, 0.22);
  z-index: 3;
}
.logo {
  width: 62%;
  height: 62%;
  object-fit: contain;
  /* keep logo upright against ring spin + node placement */
  transform: rotate(calc(var(--i) * (-360deg / var(--n))));
  animation: spin-rev 60s linear infinite;
}
.orbit[data-paused='true'] .logo {
  animation-play-state: paused;
}

.label {
  position: absolute;
  top: 105%;
  left: 50%;
  transform: translateX(-50%)
    rotate(calc(var(--i) * (-360deg / var(--n))));
  white-space: nowrap;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--ink);
  background: var(--paper);
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--hairline);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}
.label[data-show='true'] {
  opacity: 1;
}

.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 22px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: transform 0.15s ease;
}
.center:hover {
  transform: translate(-50%, -50%) scale(1.04);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes spin-rev {
  to { transform: rotate(-360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .ring,
  .logo {
    animation: none !important;
  }
}
```

Note on the counter-rotation: the `.logo` uses a continuous reverse spin animation to cancel the ring's rotation so logos stay upright while orbiting; the static `rotate(var(--i)…)` handles the per-node placement offset. Verify visually in Step 5 and adjust the two `60s` durations to stay equal if you change the speed.

- [ ] **Step 3: Swap it into the page**

In `app/page.tsx`, replace the import:
```tsx
import GroupsPreview from '@/components/home/GroupsPreview';
```
with:
```tsx
import ClubsOrbit from '@/components/home/ClubsOrbit';
```
and replace the usage `<GroupsPreview />` with `<ClubsOrbit />`.

- [ ] **Step 4: Delete the old component**

```bash
git rm components/home/GroupsPreview.tsx components/home/GroupsPreview.module.css
```

- [ ] **Step 5: Typecheck, build, visual**

Run: `npx tsc --noEmit && npm run build`
Expected: success; `grep -rni 'GroupsPreview' app components` → no results.
Then `npm run dev`, open `http://localhost:3000`: 12 club logos orbit slowly in a ring, logos stay upright, hovering one pauses the ring + shows its name, the center shows a dark "Explore Groups →" pill linking to `/groups`. Toggle reduced-motion → ring static, hover labels still work. Stop the server.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: orbital clubs ring replaces groups grid

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Task 12: Retire unused hero photo assets

**Files:**
- Delete: `public/images/hero-journey/*` except `galaxy.webp` (the static fallback).

**Interfaces:** none.

- [ ] **Step 1: Confirm only galaxy.webp is referenced**

Run:
```bash
grep -rniE 'hero-journey/(atom|dna|cell|eye|iris|deep-space|earth|solar-system)' app components && echo "STILL USED — stop" || echo "safe"
```
Expected: `safe`

- [ ] **Step 2: Delete the unused stills**

```bash
cd public/images/hero-journey
git rm atom.webp dna.webp cell.webp eye.webp iris.webp deep-space.webp earth.webp solar-system.webp
cd -
```
(Skip any filename that does not exist — only `galaxy.webp` must remain.)

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: success; static fallback still resolves `galaxy.webp`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: drop unused hero stills, keep galaxy fallback

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
EOF
)"
```

---

## Self-Review

**Spec coverage:**
- §1 Hero engine/look/text/CTAs/fallback → Tasks 6, 7, 8, 9, 10. ✓
- §2 Scroll ease + handoff → Task 7 (`LERP_K`) + Task 10 (lerp loop + poster release). ✓
- §3 Clubs orbit replaces GroupsPreview, center button, reduced-motion → Task 11. ✓
- §4a Peace Sans removal → Task 1. ✓
- §4b Gray → `rgb(199,199,199)` → Task 2. ✓
- §4c Astro Bowl band removal → Task 3. ✓
- §4d CompetitionsStrip header → Task 4. ✓
- Dependency (`ogl`) → Task 5. ✓
- Retire stills → Task 12. ✓

**Placeholder scan:** No TBD/TODO; every code step shows complete code. ✓

**Type consistency:** `createParticleRenderer`/`ParticleRenderer.render(cameraZ)`, `createDitherRenderer`/`render(source)`, `progressToCameraZ`/`headlineOpacity`/`finaleOpacity`/`LERP_K`/`SCROLL_VH`, `buildField`/`STAGES`/`Z_NEAR`/`Z_FAR`/`STATIC_FALLBACK_SRC` — names match across Tasks 6-11. The `uStageZ[9]` array length equals `STAGES.length` (9). ✓

**Known risks (call out during execution, not blockers):**
- The particle-field distributions and dither params (Tasks 6, 9) are first-pass; expect one visual-tuning pass in Task 10's Step 4.
- `ogl` uses `depthTest:false` + additive blend, so draw order does not matter; if stages bleed into each other too much, tighten the `smoothstep(4.0, 12.0, d)` fade band in the vertex shader.
- The orbit counter-rotation relies on two equal-duration keyframe animations; if logos visibly wobble, confirm both are `60s linear infinite`.
```
