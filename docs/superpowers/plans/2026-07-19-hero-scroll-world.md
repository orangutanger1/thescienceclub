# Hero Scroll-World Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the particle hero with a scroll-scrubbed, dither-shaded cinematic film (continuous zoom-out atom → galaxy) generated via OpenRouter, per the [scroll-world](https://github.com/oso95/scroll-world) method (architecture A: chained forward legs, frame-identical seams, no connectors), plus clubs-orbit statement, pill buttons, and type/contrast cleanups.

**Architecture:** Offline pipeline (`scripts/hero-film/`) generates 6 stills (OpenRouter Images API) then 6 sequential 8s video legs (OpenRouter Videos API, each leg's `first_frame` = previous leg's actual last frame extracted with ffmpeg), encoded for scrubbing (`crf 20 -g 8 faststart`). Runtime: scroll → eased progress → (leg, time) → coalesced `video.currentTime` seek on blob-loaded clips → frame drawn to offscreen 2d canvas → existing WebGL dither pass → visible canvas. Pinned captions fade per scroll window.

**Tech Stack:** Next.js 15 static export, React 19, TypeScript, `@paper-design/shaders` dither GLSL (existing), Node 24 scripts (global `fetch`, no new npm deps), static ffmpeg build.

**Spec:** `docs/superpowers/specs/2026-07-19-hero-scroll-world-design.md`

## Global Constraints

- **No test runner.** Verification = `npx tsc --noEmit` + `npm run build` + dev-server look. Pure math verified with inline `node -e` assertions. Do NOT add a test framework.
- **OpenRouter only** for generation (`OPENROUTER_API_KEY` env). No Higgsfield/Replicate/fal.
- **Money gates:** every step that submits paid API jobs is marked **💰 GATE** — show the user what will run + est. cost and get an explicit go **before** submitting. Never re-roll more than 3× per asset without asking.
- Video: **one model per chain tier** — draft `bytedance/seedance-2.0-fast` @ 480p, final `bytedance/seedance-2.0` @ **720p** (user decision: dither eats finer detail). Stills: `bytedance-seed/seedream-4.5`. Duration 8s, 16:9, `generate_audio: false`.
- **Seam rule (scroll-world):** leg i>0's `first_frame` = the previous leg's ACTUAL rendered last frame (ffmpeg-extracted), never the original still. Camera only ever pulls back/outward; never reverses across a seam.
- Dither palette unchanged: ink `#10192e`, paper `#fdfdfc`.
- Gray: `--muted` → `rgb(122,122,122)`; dark bands keep `rgb(199,199,199)`.
- Heading/bold weight 700 → 500 site-wide. Fonts: Open Sauce only.
- CTAs: `Explore Groups →` → `/groups`, `Competitions` → `/competitions`. No "National Astro Bowl" copy.
- Reduced-motion / no-WebGL / video-fail → static poster + headline + CTAs. Never blank.
- `ogl` dependency is REMOVED in Task 7. Generated masters stay out of git (`scripts/hero-film/work/` gitignored); only `public/hero-film/*` (6 mp4 + 6 webp posters) is committed.
- Commit after every task, Conventional Commits, end body with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

## File Structure

- `scripts/hero-film/lib.mjs` — **new**: OpenRouter helpers (images call, video submit/poll/download), ffmpeg wrappers, file utils.
- `scripts/hero-film/prompts.mjs` — **new**: style preambles + per-scene subjects + leg prompts (single source of truth).
- `scripts/hero-film/01-stills.mjs` — **new**: generate/re-roll stills → `work/stills/`.
- `scripts/hero-film/02-legs.mjs` — **new**: sequential leg chain, `--tier draft|final`, `--leg N` re-roll → `work/<tier>/`.
- `scripts/hero-film/03-encode.mjs` — **new**: encode `work/<tier>/legN.mp4` → `public/hero-film/legN.mp4` + `posterN.webp`.
- `.gitignore` — add `scripts/hero-film/work/`.
- `components/home/heroFilm.ts` — **new pure**: manifest, `SCROLL_VH`, `LERP_K`, `progressToFilmTime`, `captionOpacity`, caption copy data.
- `components/home/filmScrubber.ts` — **new**: blob loading, lazy prefetch, coalesced seeks, iOS priming, `drawCurrentFrame`.
- `components/home/HeroJourney.tsx` — **rewrite**: scrub loop → dither, caption layers, fallbacks.
- `components/home/HeroJourney.module.css` — **rewrite additions**: caption styles (keep poster/scrim/headline framework).
- `components/home/ClubsOrbit.tsx` / `.module.css` — statement center, kicker removed.
- `components/Button.module.css` — pill style.
- `app/globals.css` — muted gray, weights.
- **Delete:** `components/home/heroParticles.ts`, `heroTimeline.ts`, `particleRenderer.ts`, `public/images/hero-journey/` (whole dir), `ogl` from `package.json`.

---

## Task 1: Pipeline scaffold (ffmpeg, lib, prompts)

**Files:**
- Create: `scripts/hero-film/lib.mjs`, `scripts/hero-film/prompts.mjs`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `lib.mjs` exports `generateImage(model, prompt, outPath)`, `generateVideo({model, prompt, resolution, firstFramePath, outPath})`, `lastFrame(mp4, outPng)`, `firstFrame(mp4, outPng)`, `run(cmd, args)`; `prompts.mjs` exports `SCENES` (array of `{id, still, leg}` prompt strings) and `STILL_STYLE`.

- [ ] **Step 1: Install static ffmpeg (no sudo available)**

```bash
mkdir -p ~/.local/bin ~/.local/ffmpeg && cd ~/.local/ffmpeg
curl -L -o ff.tar.xz https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
tar xf ff.tar.xz --strip-components=1
ln -sf ~/.local/ffmpeg/ffmpeg ~/.local/bin/ffmpeg
ln -sf ~/.local/ffmpeg/ffprobe ~/.local/bin/ffprobe
export PATH="$HOME/.local/bin:$PATH"   # scripts also resolve this path explicitly
ffmpeg -version | head -1
```

Expected: `ffmpeg version <N>-static ...`. If the download 404s, use the mirror `https://www.johnvansickle.com/ffmpeg/old-releases/` or `apt-get download ffmpeg` alternatives — but do not proceed without a working `ffmpeg` + `ffprobe`.

- [ ] **Step 2: Verify the API key is present**

```bash
test -n "$OPENROUTER_API_KEY" && echo OK || echo "MISSING — ask user to export OPENROUTER_API_KEY"
curl -s https://openrouter.ai/api/v1/key -H "Authorization: Bearer $OPENROUTER_API_KEY" | head -c 200
```

Expected: OK + JSON with key metadata (shows limit/usage). If missing, stop and ask the user (suggest they run `! export OPENROUTER_API_KEY=...` won't persist across Bash calls — have them add it to `~/.bashrc` or pass a `.env` file path; scripts below also read `scripts/hero-film/.env` as fallback, which is gitignored).

- [ ] **Step 3: gitignore the work dir**

Append to `.gitignore`:

```
scripts/hero-film/work/
scripts/hero-film/.env
```

- [ ] **Step 4: Write `scripts/hero-film/lib.mjs`**

```js
// Shared helpers for the hero-film pipeline. Node 24, no deps.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';

const OR = 'https://openrouter.ai/api/v1';

function apiKey() {
  if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY;
  const envFile = new URL('./.env', import.meta.url).pathname;
  if (existsSync(envFile)) {
    const m = readFileSync(envFile, 'utf8').match(/OPENROUTER_API_KEY=(\S+)/);
    if (m) return m[1];
  }
  throw new Error('OPENROUTER_API_KEY not set (env or scripts/hero-film/.env)');
}

const FFMPEG = existsSync(join(homedir(), '.local/bin/ffmpeg'))
  ? join(homedir(), '.local/bin/ffmpeg') : 'ffmpeg';

export function run(args, bin = FFMPEG) {
  return execFileSync(bin, args, { stdio: ['ignore', 'pipe', 'inherit'] });
}

export function ensureDir(p) { mkdirSync(dirname(p), { recursive: true }); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, init = {}) {
  const res = await fetch(`${OR}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${body.slice(0, 400)}`);
  return JSON.parse(body);
}

export async function generateImage(model, prompt, outPath) {
  const out = await api('/images', {
    method: 'POST',
    body: JSON.stringify({
      model, prompt,
      aspect_ratio: '16:9', resolution: '2K',
      output_format: 'png', n: 1,
    }),
  });
  const b64 = out.data?.[0]?.b64_json;
  if (!b64) throw new Error(`no image in response: ${JSON.stringify(out).slice(0, 300)}`);
  ensureDir(outPath);
  writeFileSync(outPath, Buffer.from(b64, 'base64'));
  console.log(`  still → ${outPath} (cost $${out.usage?.cost ?? '?'})`);
}

function fileToDataUri(path) {
  const ext = path.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${readFileSync(path).toString('base64')}`;
}

export async function generateVideo({ model, prompt, resolution, firstFramePath, outPath, seed }) {
  const body = {
    model, prompt, resolution,
    aspect_ratio: '16:9', duration: 8, generate_audio: false,
  };
  if (seed != null) body.seed = seed;
  if (firstFramePath) {
    // Docs show HTTPS URLs; data URIs work on OpenRouter's other image inputs.
    // Task 3 Step 4 verifies this on the cheap tier before any chain run.
    body.frame_images = [{
      type: 'image_url',
      image_url: { url: fileToDataUri(firstFramePath) },
      frame_type: 'first_frame',
    }];
  }
  const job = await api('/videos', { method: 'POST', body: JSON.stringify(body) });
  console.log(`  video job ${job.id} submitted (${model} ${resolution})`);
  for (;;) {
    await sleep(20000);
    const st = await api(`/videos/${job.id}`);
    if (st.status === 'completed') {
      const url = st.unsigned_urls?.[0];
      let buf;
      if (url) buf = Buffer.from(await (await fetch(url)).arrayBuffer());
      else {
        const res = await fetch(`${OR}/videos/${job.id}/content?index=0`, {
          headers: { Authorization: `Bearer ${apiKey()}` },
        });
        if (!res.ok) throw new Error(`content download ${res.status}`);
        buf = Buffer.from(await res.arrayBuffer());
      }
      ensureDir(outPath);
      writeFileSync(outPath, buf);
      console.log(`  video → ${outPath} (cost $${st.usage?.cost ?? '?'})`);
      return;
    }
    if (st.status === 'failed') throw new Error(`video job failed: ${st.error}`);
    process.stdout.write('.');
  }
}

export function lastFrame(mp4, outPng) {
  ensureDir(outPng);
  run(['-y', '-sseof', '-0.15', '-i', mp4, '-frames:v', '1', '-q:v', '2', outPng]);
}

export function firstFrame(mp4, outPng) {
  ensureDir(outPng);
  run(['-y', '-ss', '0', '-i', mp4, '-frames:v', '1', '-q:v', '2', outPng]);
}
```

- [ ] **Step 5: Write `scripts/hero-film/prompts.mjs`**

```js
// Single source of truth for all generation prompts.
// STILL_STYLE is repeated VERBATIM in every still prompt — cohesion depends on it.
export const STILL_STYLE =
  'Cinematic scientific visualization, photoreal macro render, deep blacks and ' +
  'luminous highlights, strong silhouette and depth of field, high contrast ' +
  'monochrome-friendly lighting, centered subject on near-black void. ' +
  'No text, no letters, no logos, no watermark.';

// The seam contract, verbatim at the end of every leg prompt (scroll-world
// motion-handoff): legs end settling into the same steady outward drift the
// next leg continues.
const SETTLE =
  ' The camera never reverses, never pushes in, never cuts. It ends settling ' +
  'into a slow, steady, continuous outward drift. No text, no letters, no logos.';

export const SCENES = [
  {
    id: 'atom',
    still: `${STILL_STYLE} Subject: a single atom — a glowing nucleus wrapped in soft electron probability shells, floating in a black void.`,
    leg: `Single continuous cinematic camera move, no cuts. The camera pulls slowly backward and outward from a glowing atom; its electron shells shrink toward the center of frame as darkness grows around it.${SETTLE}`,
  },
  {
    id: 'dna',
    still: `${STILL_STYLE} Subject: a DNA double helix strand, macro close-up, elegant twisting geometry, shallow depth of field.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The receding atom is revealed to be one of countless atoms forming a luminous DNA double helix; the helix now fills the frame as the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'cell',
    still: `${STILL_STYLE} Subject: the interior of a living cell — translucent membrane, organelles, nucleus, volumetric light.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The DNA helix recedes and is revealed to sit inside the nucleus of a living cell; translucent membrane and organelles pass by as the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'earth',
    still: `${STILL_STYLE} Subject: planet Earth seen from low orbit, day-night terminator line, thin glowing atmosphere, black space behind.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The living world recedes until it is revealed as planet Earth seen from orbit — terminator line and thin atmosphere glow — as the camera keeps drifting outward into space.${SETTLE}`,
  },
  {
    id: 'solar',
    still: `${STILL_STYLE} Subject: the solar system from an oblique angle — brilliant sun, faint planetary orbit lines, planets as bright points.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. Earth shrinks to a pale dot among the planets as the whole solar system comes into view — the sun brilliant at center, faint orbital paths — while the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'galaxy',
    still: `${STILL_STYLE} Subject: a grand spiral galaxy, dense starfield, luminous core, sweeping arms.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The solar system fades to a single star among billions as a grand spiral galaxy is revealed — sweeping luminous arms, dense starfield — and the camera settles, drifting gently outward among the stars.${SETTLE}`,
  },
];
```

- [ ] **Step 6: Commit**

```bash
git add .gitignore scripts/hero-film/lib.mjs scripts/hero-film/prompts.mjs
git commit -m "feat: hero-film pipeline scaffold (OpenRouter lib + prompts)"
```

---

## Task 2: Generate the 6 scene stills 💰 GATE

**Files:**
- Create: `scripts/hero-film/01-stills.mjs`
- Output (gitignored): `scripts/hero-film/work/stills/<id>.png`

**Interfaces:**
- Consumes: `lib.mjs generateImage`, `prompts.mjs SCENES`.
- Produces: `work/stills/atom.png … galaxy.png` — leg 0's `first_frame` + style reference for review.

- [ ] **Step 1: Write `scripts/hero-film/01-stills.mjs`**

```js
// Usage: node scripts/hero-film/01-stills.mjs [id ...]
// No args = all scenes; pass ids (e.g. "dna") to re-roll individually.
import { generateImage } from './lib.mjs';
import { SCENES } from './prompts.mjs';
import { existsSync } from 'node:fs';

const MODEL = 'bytedance-seed/seedream-4.5';
const only = process.argv.slice(2);
const work = new URL('./work/stills/', import.meta.url).pathname;

for (const s of SCENES) {
  if (only.length && !only.includes(s.id)) continue;
  const out = `${work}${s.id}.png`;
  if (!only.length && existsSync(out)) { console.log(`skip ${s.id} (exists)`); continue; }
  console.log(`generating still: ${s.id}`);
  await generateImage(MODEL, s.still, out);
}
```

- [ ] **Step 2: 💰 GATE — confirm with user, then run**

Tell the user: "About to generate 6 stills on `bytedance-seed/seedream-4.5` (~$0.03–0.05 each, <$0.50 total). Go?" On approval:

```bash
node scripts/hero-film/01-stills.mjs
```

Expected: 6 lines `still → .../work/stills/<id>.png`. Transient 5xx → re-run (idempotent, skips existing). 

- [ ] **Step 3: Cohesion review gate**

Read all 6 PNGs (Read tool renders images) and check: same lighting language, deep blacks, strong single subject, no text. Show them to the user (paths) and ask which, if any, to re-roll (`node scripts/hero-film/01-stills.mjs dna` re-rolls one). Iterate until user approves the set. Max 3 re-rolls per scene without re-asking budget.

- [ ] **Step 4: Commit**

```bash
git add scripts/hero-film/01-stills.mjs
git commit -m "feat: hero-film stills generator"
```

---

## Task 3: Draft video chain (480p) 💰 GATE

**Files:**
- Create: `scripts/hero-film/02-legs.mjs`
- Output (gitignored): `scripts/hero-film/work/draft/leg<i>.mp4`, `work/draft/leg<i>_last.png`

**Interfaces:**
- Consumes: `lib.mjs generateVideo/lastFrame`, `prompts.mjs SCENES`, `work/stills/atom.png`.
- Produces: `02-legs.mjs --tier draft|final [--leg N]`; draft chain for journey approval; the chaining pattern Task 4 reuses.

- [ ] **Step 1: Write `scripts/hero-film/02-legs.mjs`**

```js
// Sequential leg chain (scroll-world architecture A).
// Usage: node scripts/hero-film/02-legs.mjs --tier draft|final [--leg N]
// Leg 0 starts from the atom STILL; leg i>0 starts from leg i-1's ACTUAL last
// frame — the frame-identical seam rule. Legs are strictly sequential.
// --leg N re-rolls a single leg (requires leg N-1's mp4 to exist); NOTE:
// re-rolling leg N does NOT invalidate leg N+1 automatically — if leg N's
// last frame changed, re-roll every later leg too.
import { generateVideo, lastFrame } from './lib.mjs';
import { SCENES } from './prompts.mjs';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const tier = args[args.indexOf('--tier') + 1];
const onlyLeg = args.includes('--leg') ? Number(args[args.indexOf('--leg') + 1]) : null;
if (!['draft', 'final'].includes(tier)) throw new Error('need --tier draft|final');

const CFG = {
  draft: { model: 'bytedance/seedance-2.0-fast', resolution: '480p' },
  final: { model: 'bytedance/seedance-2.0', resolution: '720p' },
}[tier];

const work = new URL(`./work/${tier}/`, import.meta.url).pathname;
const stills = new URL('./work/stills/', import.meta.url).pathname;

for (let i = 0; i < SCENES.length; i++) {
  if (onlyLeg != null && i !== onlyLeg) continue;
  const out = `${work}leg${i}.mp4`;
  if (onlyLeg == null && existsSync(out)) { console.log(`skip leg${i} (exists)`); continue; }
  const first = i === 0
    ? `${stills}atom.png`
    : `${work}leg${i - 1}_last.png`;
  if (i > 0 && !existsSync(first)) {
    if (!existsSync(`${work}leg${i - 1}.mp4`)) throw new Error(`leg${i - 1}.mp4 missing — chain is sequential`);
    lastFrame(`${work}leg${i - 1}.mp4`, first);
  }
  console.log(`leg${i} (${SCENES[i].id}) ← ${first}`);
  await generateVideo({ ...CFG, prompt: SCENES[i].leg, firstFramePath: first, outPath: out });
  lastFrame(out, `${work}leg${i}_last.png`);
}
console.log('chain complete');
```

- [ ] **Step 2: 💰 GATE — data-URI probe, then confirm draft run**

The Videos API docs only document HTTPS URLs for `frame_images`; we send data URIs. Probe cheaply with **leg 0 only** first. Tell the user: "Probing `frame_images` data-URI support with one draft leg (~$0.20–0.40). Then, if it works, the remaining 5 draft legs (~$1–2 total). Go?" On approval:

```bash
node scripts/hero-film/02-legs.mjs --tier draft --leg 0
```

- If the submit returns 4xx mentioning the image/url → **data URIs rejected**. STOP. Report to user with options: (a) they provide any HTTPS host for tiny PNG frames (S3/R2/etc.), (b) approve a public temp host (frames are AI-generated art, but their call), (c) abandon video, fall back to stills-only. Do not silently upload anywhere.
- If job completes → verify the clip actually starts on the atom still: `~/.local/bin/ffprobe work/draft/leg0.mp4` shows ~8s 480p; extract first frame and eyeball it against `work/stills/atom.png` (must match).

- [ ] **Step 3: Run the rest of the draft chain**

```bash
node scripts/hero-film/02-legs.mjs --tier draft
```

Sequential, ~1–5 min per leg. After each leg the script extracts `leg<i>_last.png` — **eyeball each one before the next leg renders is impossible mid-script, so review afterwards**: every `leg<i>_last.png` must look like a frame from a gentle outward drift (not a freeze, not a reversal, not garbage). Re-roll a bad leg with `--leg N`, then re-roll every later leg (seam chain).

- [ ] **Step 4: Journey approval gate**

Concatenate a review cut and hand it to the user:

```bash
cd scripts/hero-film/work/draft
for i in 0 1 2 3 4 5; do echo "file 'leg$i.mp4'"; done > list.txt
~/.local/bin/ffmpeg -y -f concat -safe 0 -i list.txt -c copy journey-draft.mp4
```

Ask the user to watch `scripts/hero-film/work/draft/journey-draft.mp4` and approve the journey (motion, pacing, scene content) before any 720p spend. Iterate re-rolls on the draft tier until approved.

- [ ] **Step 5: Commit**

```bash
git add scripts/hero-film/02-legs.mjs
git commit -m "feat: hero-film leg chain generator (seam-locked, tiered)"
```

---

## Task 4: Final 720p chain + encode + posters 💰 GATE

**Files:**
- Create: `scripts/hero-film/03-encode.mjs`
- Output (committed): `public/hero-film/leg0.mp4 … leg5.mp4`, `poster0.webp … poster5.webp`

**Interfaces:**
- Consumes: `02-legs.mjs --tier final`, `lib.mjs run/firstFrame`.
- Produces: the exact asset paths the runtime manifest (Task 5) hardcodes: `/hero-film/leg<i>.mp4`, `/hero-film/poster<i>.webp`.

- [ ] **Step 1: 💰 GATE — confirm final run**

Tell the user: "Draft approved. Rendering the final chain on `bytedance/seedance-2.0` at 720p — 6 legs × 8s ≈ $7–8. Go?" On approval:

```bash
node scripts/hero-film/02-legs.mjs --tier final
```

Review each `work/final/leg<i>_last.png` as in Task 3 Step 3; re-roll with `--leg N` (+ later legs) if a leg breaks the drift. Same 3-re-roll budget rule.

- [ ] **Step 2: Write `scripts/hero-film/03-encode.mjs`**

```js
// Encode final legs for scrubbing + extract posters.
// Usage: node scripts/hero-film/03-encode.mjs [--tier final]
// crf 20, GOP 8 (short GOP = cheap seeks; blob loading makes it seekable
// anywhere), faststart, no audio, light unsharp against video softness.
import { run, firstFrame, ensureDir } from './lib.mjs';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const tier = args.includes('--tier') ? args[args.indexOf('--tier') + 1] : 'final';
const work = new URL(`./work/${tier}/`, import.meta.url).pathname;
const pub = new URL('../../public/hero-film/', import.meta.url).pathname;

for (let i = 0; i < 6; i++) {
  const src = `${work}leg${i}.mp4`;
  if (!existsSync(src)) throw new Error(`${src} missing`);
  const out = `${pub}leg${i}.mp4`;
  ensureDir(out);
  run(['-y', '-i', src, '-an', '-vf', 'unsharp=5:5:0.8:5:5:0.0',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-g', '8', '-keyint_min', '8', '-sc_threshold', '0',
    '-movflags', '+faststart', out]);
  const posterPng = `${work}poster${i}.png`;
  firstFrame(out, posterPng);
  run(['-y', '-i', posterPng, '-vf', 'scale=1280:-2', `${pub}poster${i}.webp`]);
  console.log(`encoded leg${i} + poster${i}`);
}
```

- [ ] **Step 3: Run encode + sanity-check**

```bash
node scripts/hero-film/03-encode.mjs
ls -la public/hero-film/
~/.local/bin/ffprobe -v error -show_entries stream=width,height,duration -of csv public/hero-film/leg0.mp4
```

Expected: 6 mp4 (each roughly 2–8 MB — if >15 MB, encode settings wrong) + 6 webp; leg0 reports 1280×720, ~8s.

- [ ] **Step 4: Commit assets**

```bash
git add scripts/hero-film/03-encode.mjs public/hero-film/
git commit -m "feat: hero film assets — 6-leg 720p scrub chain + posters"
```

---

## Task 5: `heroFilm.ts` — pure manifest + timeline math

**Files:**
- Create: `components/home/heroFilm.ts`

**Interfaces:**
- Produces (consumed by Tasks 6–7):
  - `interface Leg { src: string; poster: string; weight: number }`
  - `const LEGS: readonly Leg[]` (6 entries)
  - `const SCROLL_VH = 760`, `const LERP_K = 0.085`
  - `progressToFilmTime(p: number): { leg: number; t: number }` — `t ∈ [0,1)` within leg
  - `captionOpacity(p: number, i: number): number` — caption i (0=headline … 5=finale)
  - `interface Caption { eyebrow?: string; title: string; body?: string; tags: string[] }`
  - `const CAPTIONS: readonly Caption[]` (indices 1–4; headline/finale are JSX in Task 7)
  - `const STATIC_FALLBACK_SRC = '/hero-film/poster0.webp'`

- [ ] **Step 1: Write `components/home/heroFilm.ts`**

```ts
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

/** Pinned scroll length in vh. NOT read by CSS — HeroJourney.module.css
 * `.wrap` height must be kept in sync manually. */
export const SCROLL_VH = 760;

/** Per-frame easing: current += (target - current) * LERP_K. */
export const LERP_K = 0.085;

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
```

- [ ] **Step 2: Verify the math with node**

```bash
node -e "
const m = require('./components/home/heroFilm.ts');" 2>/dev/null || npx tsx -e "
import { progressToFilmTime, captionOpacity, LEGS } from './components/home/heroFilm';
const eq = (a,b,msg) => { if (Math.abs(a-b) > 1e-6) throw new Error(msg + ': ' + a + ' != ' + b); };
// p=0 → leg 0 start; p=1 → last leg end
let r = progressToFilmTime(0); eq(r.leg, 0, 'p0 leg'); eq(r.t, 0, 'p0 t');
r = progressToFilmTime(1); eq(r.leg, 5, 'p1 leg'); eq(r.t, 0.999, 'p1 t');
// monotonic film time across the whole range
let prev = -1;
for (let p = 0; p <= 1.0001; p += 0.001) {
  const { leg, t } = progressToFilmTime(p);
  const abs = leg + t;
  if (abs < prev - 1e-9) throw new Error('film time regressed at p=' + p);
  prev = abs;
}
// captions: 0 visible at start, gone by its band end; finale 0 at start, 1 at end
eq(captionOpacity(0, 0), 1, 'headline at 0');
eq(captionOpacity(1, 0), 0, 'headline at 1');
eq(captionOpacity(0, 5), 0, 'finale at 0');
eq(captionOpacity(1, 5), 1, 'finale at 1');
// middle caption peaks inside its own band only
if (captionOpacity(0, 2) !== 0) throw new Error('caption 2 leaking at p=0');
console.log('heroFilm math OK');
"
```

If `tsx` is unavailable, use: `npx tsx@latest` (one-shot, no dependency added). Expected: `heroFilm math OK`.

- [ ] **Step 3: Typecheck + commit**

```bash
npx tsc --noEmit
git add components/home/heroFilm.ts
git commit -m "feat: hero film manifest and scrub timeline math"
```

---

## Task 6: `filmScrubber.ts` — blob videos + coalesced seeking

**Files:**
- Create: `components/home/filmScrubber.ts`

**Interfaces:**
- Consumes: `Leg`, `LEGS`, `progressToFilmTime` from `./heroFilm`.
- Produces (consumed by Task 7):
  - `interface FilmScrubber { setProgress(p: number): void; drawCurrentFrame(ctx: CanvasRenderingContext2D, w: number, h: number): boolean; primeAll(): void; dispose(): void }`
  - `createFilmScrubber(legs: readonly Leg[], onError: () => void): FilmScrubber`

- [ ] **Step 1: Write `components/home/filmScrubber.ts`**

```ts
// Scroll-scrub playback for the hero film chain. Techniques from the
// scroll-world scrub engine (github.com/oso95/scroll-world):
//  - each clip is fetched as a Blob and played from an object URL, so
//    video.seekable covers the full range on any static host;
//  - seeks are coalesced: never set currentTime while the decoder is still
//    seeking (a fast flick would pile seeks up and freeze the clip);
//  - clips lazy-load (current leg ± 1) and are primed (muted play→pause) on
//    the first touch gesture so iOS paints seeked frames.
import { type Leg, progressToFilmTime } from './heroFilm';

export interface FilmScrubber {
  /** Feed the eased scroll progress; converts to a coalesced seek. */
  setProgress(p: number): void;
  /** Draw the current film frame cover-fit; false while no frame is ready. */
  drawCurrentFrame(ctx: CanvasRenderingContext2D, w: number, h: number): boolean;
  /** iOS: call once on first user gesture. */
  primeAll(): void;
  dispose(): void;
}

interface Slot {
  video: HTMLVideoElement | null;
  url: string | null;
  loading: boolean;
  ready: boolean;
  failed: boolean;
}

export function createFilmScrubber(
  legs: readonly Leg[],
  onError: () => void,
): FilmScrubber {
  const slots: Slot[] = legs.map(() => ({
    video: null, url: null, loading: false, ready: false, failed: false,
  }));
  let active = 0;
  let activeT = 0;
  let primed = false;
  let disposed = false;

  const load = (i: number) => {
    const s = slots[i];
    if (!s || s.loading || s.failed) return;
    s.loading = true;
    fetch(legs[i].src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        if (disposed) return;
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        s.url = URL.createObjectURL(blob);
        v.src = s.url;
        v.addEventListener('loadeddata', () => {
          s.ready = true;
          try { v.pause(); } catch { /* noop */ }
          if (primed) prime(v);
        });
        s.video = v;
      })
      .catch(() => {
        s.failed = true;
        onError();
      });
  };

  const prime = (v: HTMLVideoElement) => {
    try {
      const p = v.play();
      if (p) p.then(() => { try { v.pause(); } catch { /* noop */ } }).catch(() => {});
    } catch { /* noop */ }
  };

  return {
    setProgress(p) {
      const { leg, t } = progressToFilmTime(p);
      active = leg;
      activeT = t;
      load(leg);
      if (leg + 1 < legs.length) load(leg + 1);
      if (leg > 0) load(leg - 1);
      const s = slots[leg];
      const v = s.video;
      if (!s.ready || !v || v.seeking) return; // coalesce: skip while seeking
      const target = t * (v.duration || 8);
      if (Math.abs(v.currentTime - target) > 0.008) {
        try { v.currentTime = target; } catch { /* noop */ }
      }
    },
    drawCurrentFrame(ctx, w, h) {
      const s = slots[active];
      const v = s?.video;
      if (!s?.ready || !v || v.readyState < 2) return false;
      // Cover-fit the 16:9 frame into the w×h canvas.
      const vw = v.videoWidth || 1280;
      const vh = v.videoHeight || 720;
      const scale = Math.max(w / vw, h / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh);
      return true;
    },
    primeAll() {
      primed = true;
      for (const s of slots) if (s.video) prime(s.video);
    },
    dispose() {
      disposed = true;
      for (const s of slots) {
        if (s.video) { s.video.src = ''; s.video = null; }
        if (s.url) URL.revokeObjectURL(s.url);
      }
    },
  };
}
```

Note: no explicit seam crossfade — seams are frame-identical by construction (Task 3/4); the active-leg switch lands on matching pixels. `activeT` is intentionally unused beyond seek targeting; do not add state.

- [ ] **Step 2: Typecheck + commit**

```bash
npx tsc --noEmit
git add components/home/filmScrubber.ts
git commit -m "feat: blob-seek film scrubber with coalesced seeking"
```

---

## Task 7: Rewrite `HeroJourney` (film → dither, captions, fallbacks)

**Files:**
- Modify: `components/home/HeroJourney.tsx` (full rewrite below)
- Modify: `components/home/HeroJourney.module.css` (additions/edits below)
- Delete: `components/home/heroParticles.ts`, `components/home/heroTimeline.ts`, `components/home/particleRenderer.ts`
- Modify: `package.json` (remove `ogl`)

**Interfaces:**
- Consumes: `heroFilm` (LEGS, SCROLL_VH via CSS sync, LERP_K, captionOpacity, CAPTIONS, STATIC_FALLBACK_SRC), `filmScrubber`, `ditherRenderer` (unchanged), `Button`.
- Produces: default export `HeroJourney()` used by `app/page.tsx` (unchanged import).

- [ ] **Step 1: Replace `components/home/HeroJourney.tsx`**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button';
import styles from './HeroJourney.module.css';
import {
  LEGS,
  LERP_K,
  CAPTIONS,
  captionOpacity,
  STATIC_FALLBACK_SRC,
} from './heroFilm';
import { createFilmScrubber } from './filmScrubber';
import { createDitherRenderer } from './ditherRenderer';

export default function HeroJourney() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const wrapRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);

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
    const offctx = offscreen.getContext('2d');
    const dither = createDitherRenderer(canvas, dpr);
    if (!offctx || !dither) {
      setMode('static');
      return;
    }
    const scrubber = createFilmScrubber(LEGS, () => setMode('static'));

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let target = 0;
    let current = 0;
    let painted = false; // first film frame has reached the dither canvas

    const syncSize = () => {
      const rect = poster.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      offscreen.width = w;
      offscreen.height = h;
      dither.resize(w, h);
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
      current += (target - current) * LERP_K;
      if (Math.abs(target - current) < 0.0002) current = target;

      scrubber.setProgress(current);
      if (scrubber.drawCurrentFrame(offctx, offscreen.width, offscreen.height)) {
        dither.render(offscreen);
        if (!painted) {
          painted = true;
          canvas.style.opacity = '1';
        }
      }

      for (let i = 0; i < LEGS.length; i++) {
        const el = captionRefs.current[i];
        if (!el) continue;
        const o = captionOpacity(current, i);
        el.style.opacity = String(o);
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      }

      // Graceful handoff: fade + shrink slightly as the pin releases.
      const release = Math.max(0, (current - 0.92) / 0.08);
      poster.style.opacity = String(1 - release * 0.35);
      poster.style.transform = `scale(${1 - release * 0.04})`;

      // Keep the loop alive until eased progress converges AND a frame painted
      // (video decode is async — a converged target can still be frame-less).
      if (current === target && painted) return;
      if (inView) rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!rafId && !disposed) rafId = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      readTarget();
      kick();
    };
    const onFirstGesture = () => {
      scrubber.primeAll();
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
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });
    kick();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      io.disconnect();
      ro.disconnect();
      scrubber.dispose();
      dither.dispose();
    };
  }, []);

  const isStatic = mode === 'static';
  const setCaptionRef = (i: number) => (el: HTMLDivElement | null) => {
    captionRefs.current[i] = el;
  };

  return (
    <section
      ref={wrapRef}
      className={isStatic ? styles.wrapStatic : styles.wrap}
      aria-label="The Science Club — every scale of science"
    >
      <div className={styles.sticky}>
        <div ref={posterRef} className={styles.poster}>
          {/* Poster underlay: visible until the film's first frame paints
              (and permanently in static mode). */}
          <img
            className={styles.staticBg}
            src={STATIC_FALLBACK_SRC}
            alt=""
            aria-hidden="true"
          />
          {!isStatic && (
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          )}
          <div className={styles.scrim} aria-hidden="true" />

          {/* Caption 0: opening headline */}
          <div ref={setCaptionRef(0)} className={styles.headline}>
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

          {/* Captions 1–4: scale stops */}
          {!isStatic &&
            CAPTIONS.map((c, i) =>
              c ? (
                <div key={i} ref={setCaptionRef(i)} className={styles.caption}>
                  <span className={styles.eyebrow}>{c.eyebrow}</span>
                  <p className={styles.captionTitle}>{c.title}</p>
                  <p className={styles.captionBody}>{c.body}</p>
                  <div className={styles.tags}>
                    {c.tags.map((t) => (
                      <span key={t} className={styles.tag}>{t}</span>
                    ))}
                  </div>
                </div>
              ) : null,
            )}

          {/* Caption 5: finale */}
          {!isStatic && (
            <div ref={setCaptionRef(5)} className={styles.finale}>
              <p className={styles.finaleTitle}>
                Sparking a supernova of scientific breakthroughs in the age of AI.
              </p>
              <div className={styles.tags}>
                <span className={styles.tag}>Astrophysics Club</span>
              </div>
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

- [ ] **Step 2: Update `components/home/HeroJourney.module.css`**

Edits to the existing file:

a) `.wrap` height 620vh → **760vh** (sync with `SCROLL_VH`); mobile media query 520vh → **640vh**. Update the top-of-file comment to name `heroFilm.ts`.

b) `.canvas`: start hidden until first frame (JS flips opacity):

```css
.canvas,
.staticBg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.canvas {
  opacity: 0;
  transition: opacity 0.4s ease;
}
.staticBg {
  object-fit: cover;
  opacity: 0.7;
}
```

c) Captions 1–4 (bottom-left, pinned) + finale tags — append:

```css
.caption {
  position: absolute;
  left: clamp(24px, 6vw, 80px);
  bottom: clamp(48px, 10vh, 110px);
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0;
  pointer-events: none;
  will-change: opacity;
}

.eyebrow {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8fa8ff;
}

.captionTitle {
  color: var(--paper);
  font-size: clamp(1.5rem, 3vw, 2.4rem);
  font-weight: 500;
  line-height: 1.1;
  margin: 0;
}

.captionBody {
  color: rgba(253, 253, 252, 0.72);
  font-size: 0.98rem;
  line-height: 1.55;
  margin: 0;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  font-size: 0.74rem;
  font-weight: 500;
  color: var(--paper);
  border: 1px solid rgba(253, 253, 252, 0.35);
  border-radius: 999px;
  padding: 5px 12px;
  white-space: nowrap;
}

.finale .tags {
  justify-content: center;
}
```

d) In `.finaleTitle`, change `font-weight: 900` → `font-weight: 500`.

- [ ] **Step 3: Delete the particle stack + `ogl`**

```bash
git rm components/home/heroParticles.ts components/home/heroTimeline.ts components/home/particleRenderer.ts
npm uninstall ogl
```

Then verify nothing references them:

```bash
grep -rn "heroParticles\|heroTimeline\|particleRenderer\|from 'ogl'" components app && echo "FOUND — fix" || echo clean
```

- [ ] **Step 4: Typecheck + build + look**

```bash
npx tsc --noEmit
npm run build
```

Expected: both clean; build output contains `out/hero-film/leg0.mp4`. Then `npm run dev`, open `http://localhost:3000`:
- headline over dithered atom on load; scroll eases the film forward; captions 1–4 fade in/out bottom-left; finale + CTAs at the end; handoff shrink at release.
- DevTools console clean; Network shows legs fetched as blobs (leg0 + leg1 up front, others on approach).
- OS reduced-motion on → static poster + headline + CTAs.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: scroll-scrubbed hero film through dither shader

Replaces the ogl particle hero with the scroll-world technique: six
seam-locked video legs scrubbed by eased scroll progress, drawn through
the existing dither pass, with per-scale captions naming the club's
research groups."
```

---

## Task 8: Clubs orbit statement

**Files:**
- Modify: `components/home/ClubsOrbit.tsx`
- Modify: `components/home/ClubsOrbit.module.css`

**Interfaces:**
- Consumes: `groups` from `@/data/groups` (`{slug, name, logo, url?}`), existing ring CSS vars `--n`/`--i`/`--r`.
- Produces: same default export, no props.

- [ ] **Step 1: Rewrite `components/home/ClubsOrbit.tsx`**

```tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { groups } from '@/data/groups';
import styles from './ClubsOrbit.module.css';

const CYCLE_MS = 2500;

export default function ClubsOrbit() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [cycled, setCycled] = useState(0);
  const n = groups.length;

  // Idle: auto-cycle the statement through every club. Hover locks it.
  useEffect(() => {
    if (hovered) return;
    const id = setInterval(() => setCycled((c) => (c + 1) % n), CYCLE_MS);
    return () => clearInterval(id);
  }, [hovered, n]);

  const current = hovered
    ? groups.find((g) => g.slug === hovered)!
    : groups[cycled];

  return (
    <section className={`container section ${styles.wrap}`}>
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
                data-active={current.slug === g.slug ? 'true' : 'false'}
                style={{ ['--i' as string]: i }}
                onMouseEnter={() => setHovered(g.slug)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(g.slug)}
                onBlur={() => setHovered(null)}
                aria-label={g.name}
              >
                <img className={styles.logo} src={g.logo} alt="" />
              </Link>
            );
          })}
        </div>

        <Link href="/groups" className={styles.center} aria-live="polite">
          <span className={styles.lead}>Hosting</span>
          <span key={current.slug} className={styles.clubName}>
            {current.name}
          </span>
          <span className={styles.centerArrow} aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update `components/home/ClubsOrbit.module.css`**

Remove the `.heading` and `.label` rule blocks (heading/tooltip gone). Replace `.center`/`.center:hover` and append node-active + statement styles:

```css
.node[data-active='true'] {
  border-color: var(--accent);
  box-shadow: 0 6px 24px rgba(27, 77, 255, 0.22);
  z-index: 3;
}

.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  max-width: min(300px, 52vw);
  text-align: center;
  text-decoration: none;
  color: var(--ink);
}
.center:hover .centerArrow {
  transform: translateX(4px);
}

.lead {
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
}

.clubName {
  font-family: var(--font-display);
  font-size: clamp(1.1rem, 2.4vw, 1.6rem);
  font-weight: 500;
  line-height: 1.15;
  animation: clubIn 0.35s ease;
}

.centerArrow {
  margin-top: 4px;
  transition: transform 0.15s ease;
}

@keyframes clubIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
```

Also extend the reduced-motion block:

```css
@media (prefers-reduced-motion: reduce) {
  .ring,
  .logo,
  .clubName {
    animation: none !important;
  }
}
```

- [ ] **Step 3: Verify + commit**

```bash
npx tsc --noEmit && npm run build
```

Dev-server look: no "Research Groups" kicker, no heading; center reads "HOSTING / <club name> / →", cycles every ~2.5s; hovering a logo pauses ring + locks the name + highlights that node; center click → `/groups`.

```bash
git add components/home/ClubsOrbit.tsx components/home/ClubsOrbit.module.css
git commit -m "feat: clubs orbit statement center (Hosting <club>)"
```

---

## Task 9: Pill buttons

**Files:**
- Modify: `components/Button.module.css`

**Interfaces:**
- Consumes/produces: `Button.tsx` API unchanged (`solid | outline | outlineLight`, `arrow`).

- [ ] **Step 1: Update `.btn` and `.solid`**

In `components/Button.module.css`, replace the `.btn` block and `.solid` rules:

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  font-family: var(--font-body);
  font-size: 0.95rem;
  font-weight: 500;
  text-decoration: none;
  border-radius: 999px;
  transition: background 0.15s ease, color 0.15s ease;
}
.solid { background: var(--ink); color: var(--paper); }
.solid:hover { background: var(--accent); }
```

(Removes `letter-spacing: 0.1em` and `text-transform: uppercase`; `outline`/`outlineLight`/`arrow` rules stay as-is — they inherit the pill radius from `.btn`.)

- [ ] **Step 2: Verify + commit**

`npm run dev` look: hero CTAs + any page buttons are pills, sentence case, ink fill w/ arrow + outlined pair (matches the reference screenshot's shapes in site palette).

```bash
git add components/Button.module.css
git commit -m "style: pill buttons, sentence case"
```

---

## Task 10: Gray contrast + lighter weights

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Darker muted on paper**

In `app/globals.css` line 6:

```css
  --muted: rgb(122, 122, 122);
```

(`.band .muted` already pins `rgb(199, 199, 199)` on dark bands — leave it.)

- [ ] **Step 2: Lighter heading + bold weight**

Replace lines 28–31:

```css
h1, h2 { font-family: var(--font-display); font-weight: 500; }
h1 { font-size: clamp(2.4rem, 6vw, 4.2rem); }
h2 { font-size: clamp(1.8rem, 4vw, 2.8rem); }
h3 { font-size: 1.15rem; font-weight: 500; }
```

And add after the `h3` rule:

```css
strong, b { font-weight: 500; }
```

- [ ] **Step 3: Sweep leftover 700+ weights in home components**

```bash
grep -rn "font-weight: 7\|font-weight: 8\|font-weight: 9" components app --include="*.css" | grep -v node_modules
```

For each hit in **home-page** components (HeroJourney kicker, ClubsOrbit, Footer, etc.): change to 500. Leave non-home pages untouched unless trivially the same pattern.

- [ ] **Step 4: Verify + commit**

`npm run build` + dev look: body muted text visibly darker than before on cream background; headings/bold noticeably lighter.

```bash
git add -A
git commit -m "style: darker muted gray, 500-weight headings and bold"
```

---

## Task 11: Seam QA + asset cleanup + final verification

**Files:**
- Delete: `public/images/hero-journey/` (galaxy.webp now unused — fallback is `/hero-film/poster0.webp`)

- [ ] **Step 1: Confirm galaxy.webp unused, delete dir**

```bash
grep -rn "hero-journey" components app --include="*.ts" --include="*.tsx" --include="*.css" && echo "FOUND — fix first" || git rm -r public/images/hero-journey
```

- [ ] **Step 2: Seam QA (scroll-world Step 8)**

With `npm run dev` running, drive a headless browser over each of the 5 seams. Seam scroll positions: with weights `[1.35,1,1,1,1,1.35]` (total 7.7) over a `760vh − 100vh = 660vh` scrollable pin, seam k (after leg k) sits at `scrollY ≈ 660vh × (cumWeight_k / 7.7)` from hero top. For each seam: screenshot at seam−30px and seam+30px after letting the lerp settle (~1s), compare — frames must be near-identical (no content pop). Any pop = the chain was broken during re-rolls (a leg's `first_frame` didn't come from its predecessor's final render) → regenerate that leg pair (Task 3/4 scripts) and re-encode.

Also verify in the console: no errors, and

```js
document.querySelectorAll('video').length      // ≥ 2 once scrolled
// spot-check a video: seekable full range
const v = document.querySelector('video'); v.seekable.end(0) > 0
```

- [ ] **Step 3: Full verification sweep**

```bash
npx tsc --noEmit
npm run build
grep -rniE "astro bowl|peace" app components || echo clean
```

Expected: clean, clean, `clean`. Dev-server pass end-to-end: hero journey (load → scroll → finale → handoff), clubs orbit statement, pill buttons, gray/weight changes, reduced-motion fallback.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: retire hero-journey stills, seam QA pass"
```
