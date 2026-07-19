# Hero Scroll-World + Home Polish — Design Spec

**Date:** 2026-07-19
**Status:** Approved direction; replaces the particle-hero implementation from
`docs/superpowers/plans/2026-07-19-hero-particle-journey-redesign.md`.

## Goal

Replace the abstract particle hero with a **scroll-scrubbed cinematic film**: one
continuous pre-rendered camera flight through the scales of the universe — atom →
DNA → cell → Earth → solar system → galaxy — rendered through the site's existing
ink/paper dither shader. Scroll drives the film's time (scale.com / Apple product-page
technique, via the [scroll-world](https://github.com/oso95/scroll-world) method).
Each scale carries a pinned caption tying it to The Science Club's groups. Plus:
clubs-orbit hover statement, pill buttons, darker muted gray, lighter heading weights.

## Non-goals

- No mobile-native 9:16 film (desktop-only encodes; phones degrade gracefully to
  posters + hardened scrubbing of the desktop clip).
- No Higgsfield, Replicate, or fal.ai — **OpenRouter only** (user's existing key).
- No change to dither palette: ink `#10192e`, paper `#fdfdfc`.
- No test framework. Verification = `npx tsc --noEmit` + `npm run build` + dev-server look.

## Part 1 — Film generation pipeline (one-time, offline)

Scripts live in `scripts/hero-film/` (Node 18+, plain JS, no new npm deps — use
`fetch`). Requires `OPENROUTER_API_KEY` env var and `ffmpeg`/`ffprobe` on PATH
(install during implementation if missing). Generated masters are kept **out of
git** (`scripts/hero-film/work/` gitignored); only final encoded clips + posters
land in `public/hero-film/`.

### 1.1 Scene stills — OpenRouter Images API

`POST https://openrouter.ai/api/v1/images`, model `bytedance/seedream-4.5`
(fallback `openai/gpt-image-1` if seedream output disappoints). One still per
scene, 16:9, all sharing one **style preamble** verbatim for cohesion:

> Cinematic scientific visualization, photoreal macro render, deep blacks and
> luminous highlights, strong silhouette and depth, high contrast monochrome-friendly
> lighting, centered subject, no text, no letters, no logos.

High contrast matters because the runtime dither pass quantizes to duotone —
detail must live in luminance, not hue.

Scenes (`work/still_<id>.png`):

| # | id | Subject prompt core |
|---|----|---------------------|
| 0 | atom | a single atom, glowing nucleus, electron probability shell, black void |
| 1 | dna | DNA double helix strand, macro depth of field |
| 2 | cell | living cell interior, organelles, membrane translucency |
| 3 | earth | Earth from low orbit, terminator line, thin atmosphere glow |
| 4 | solar | the solar system, sun and planetary orbits, oblique view |
| 5 | galaxy | spiral galaxy, dense starfield, luminous core |

Review gate: stills must read as one world (angle, light, contrast). Re-roll
off-style ones individually.

### 1.2 Camera legs — OpenRouter Videos API (architecture A)

`POST /api/v1/videos`, async job + poll `GET /api/v1/videos/{jobId}`.
**One model for the whole chain.** Continuous **zoom-out** (powers-of-ten): the
camera only ever pulls back/outward; each scale is revealed as the previous one
shrinks into it. Camera direction never reverses across a seam → no rewind stutter.

- Leg 0: `frame_images: [{frame_type: "first_frame", ...atom still}]`, prompt: slow
  continuous pull-back from the atom as the frame widens.
- Leg i (1–5): `first_frame` = **previous leg's actual last frame** (extracted via
  `ffmpeg -sseof -0.15 ... -frames:v 1`), prompt: "continue the same smooth
  continuous pull-back with no cuts; the previous scale recedes and is revealed to
  sit inside <scene i>; never reverse or push in; end settling into a slow steady
  outward drift. No text."
- No `last_frame` conditioning, no connectors — the legs ARE the film; seams are
  frame-identical by construction. Sequential generation (each leg needs the
  previous leg's frames).
- Params: duration 8s, 16:9.
- **Draft pass first:** whole chain on `bytedance/seedance-2.0-fast` at 480p
  (~$1–2 total) → user approves the journey → **final pass** re-renders legs on
  `bytedance/seedance-2.0` at **720p** (~$1.2/leg, ~$7–8 total). 720p is final
  quality by decision: the dither pass quantizes away anything finer.
- Re-roll budget: up to 3 attempts/leg (content-filter or bad motion). Eyeball each
  leg's last frame before chaining the next (must look like a mid-drift frame).

### 1.3 Encode

Per final leg, into `public/hero-film/leg<i>.mp4`:

```bash
ffmpeg -i src.mp4 -an -vf "unsharp=5:5:0.8:5:5:0.0" \
  -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart out.mp4
```

Native resolution (720p), no upscale. Also extract each leg's first frame as a
webp poster (`public/hero-film/poster<i>.webp`); poster0 doubles as the static
fallback (replaces `galaxy.webp` role).

## Part 2 — Runtime hero (`HeroJourney` rewrite)

Adapts scroll-world's scrub-engine **techniques** into our React component rather
than mounting the vanilla engine, because the film must pass through our WebGL
dither — the stock engine paints raw video.

### Data flow

```
scroll → target progress p ∈ [0,1]
  RAF: current += (target−current) * LERP_K        (existing eased-scrub feel)
  current → (leg index, time within leg)            (heroFilm.ts pure math)
  hidden <video> per leg: coalesced seek to time
  video frame → drawImage → offscreen 2d canvas → existing ditherRenderer → visible canvas
  current → caption opacities                       (heroFilm.ts pure math)
```

### Modules

- `components/home/heroFilm.ts` — **new, pure**: manifest (leg srcs, poster srcs,
  per-leg scroll weights), `progressToFilmTime(p)` → `{leg, t}`, per-caption
  opacity windows, `SCROLL_VH`, `LERP_K`. Replaces `heroTimeline.ts` +
  `heroParticles.ts` (both deleted, with `particleRenderer.ts`; `ogl` dep removed).
- `components/home/filmScrubber.ts` — **new**: loads each leg as a **Blob →
  object URL** (guarantees `video.seekable` full range on any static host),
  lazy-prefetches the next leg, **coalesces seeks** (never issue a new
  `currentTime` while `seeking` — prevents flick-freeze), `muted playsinline
  preload` attributes, exposes `drawCurrentFrame(ctx)`. Crossfade band of a few
  frames at each seam via double-draw alpha (insurance; seams are frame-matched).
- `components/home/ditherRenderer.ts` — unchanged API (already takes an
  `HTMLCanvasElement` source).
- `components/home/HeroJourney.tsx` — rewrite: pinned section (`SCROLL_VH` tall),
  sticky viewport, dither canvas, caption layer, fallback logic.
- `components/home/HeroJourney.module.css` — caption + layout styles.

### Captions (pinned, bottom-left, fade by scroll window)

| Scene | Copy |
|---|---|
| atom (opening, centered header) | kicker "For middle & high school scientists" · H1 "Sparking a supernova of scientific breakthroughs." · sub line · pill CTAs: `Explore Groups →` `/groups`, `Competitions` `/competitions` · "Scroll ↓" hint |
| dna | eyebrow "10⁻⁹ m — the code of life" · line about genetic frontier · clubs: Genome Editing & Genetic Engineering, Bio Agents, Anti-Aging Research Group |
| cell | eyebrow "10⁻⁵ m — living machinery" · clubs: Biomedical Engineering Group, AI Life Guardian |
| earth | eyebrow "10⁷ m — one planet" · clubs: Earth Science Club, Climate Change Task Force |
| solar | eyebrow "10¹³ m — reaching for orbit" · clubs: Young Aerospace Engineers Society |
| galaxy (finale, centered) | line "Sparking a supernova of scientific breakthroughs in the age of AI." · Astrophysics Club callout · pill CTAs repeat |

Exact copy drafted at implementation; club names verbatim from `data/groups.ts`.
Caption text on-film uses white/paper tones over a subtle scrim (existing pattern).

### Fallbacks

- `prefers-reduced-motion`, WebGL unavailable, or any video fails to load →
  static mode: dithered `poster0.webp` (atom) + opening header + CTAs. Never blank.
- Phones (coarse pointer / ≤860px): same desktop clips but poster shown until
  first frame paints, seek coalescing, prime video on first touch (iOS),
  ignore height-only resizes. No portrait encodes (out of scope).

## Part 3 — Clubs orbit statement

`ClubsOrbit.tsx`:
- Delete the `Research Groups` kicker (keep or drop the `Twelve teams` heading —
  drop it; the statement is the heading now).
- Center of ring becomes the scale.com-style statement: fixed lead **"Hosting"** +
  cycling club name, e.g. "Hosting **the Astrophysics Club**". Idle: auto-cycles
  through all clubs (~2.5s interval, fade swap). Hover on an orbiting logo: cycle
  pauses, statement locks to that club, that logo scales up slightly. Statement
  (or a `→` beneath it) links to `/groups`; per-logo links unchanged.
- Existing hover label tooltip on nodes removed (statement replaces it).

## Part 4 — Buttons, gray, weights

- `Button.module.css`: `border-radius: 999px`; remove `text-transform: uppercase`
  + `letter-spacing`; `font-size` ~0.95rem sentence case; keep arrow hover slide.
  `solid` = ink background (`var(--ink)`), paper text; `outline`/`outlineLight`
  = 1px border pill. (Screenshot reference: filled pill + outlined pill pair.)
- `globals.css`: `--muted: rgb(122,122,122)` (darker on paper for contrast);
  dark bands keep `rgb(199,199,199)` via the existing `.band .muted` override.
- Heading weight: h1/h2/h3 and `strong`/`b` render at 500 instead of 700
  (site-wide rule in `globals.css`; hero title included).

## Verification

- Pipeline: each script idempotent + resumable (skips completed artifacts);
  stills/draft/final gated on user eyeball approval.
- Seam QA (scroll-world step 8): screenshot just before/after each seam in a
  headless browser — near-identical frames; console clean; `video.seekable.end(0) > 0`.
- `npx tsc --noEmit`, `npm run build` (static export must include `public/hero-film/`).
- Reduced-motion check: stills fallback renders.

## Cost summary (user-approved)

| Item | Model | Est. |
|---|---|---|
| 6 stills | seedream-4.5 | < $1 |
| Draft chain 6×8s 480p | seedance-2.0-fast | ~$1–2 |
| Final chain 6×8s 720p | seedance-2.0 | ~$7–8 |
| Re-roll headroom | — | ~$2 |
| **Total** | | **~$11–13** |
