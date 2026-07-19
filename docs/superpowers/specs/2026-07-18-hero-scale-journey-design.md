# Hero "Every Scale of Science" Scroll Journey — Design (v3: layered stills + paper-design dither)

**Date:** 2026-07-18 (v3 — supersedes the v2 scrubbed-video approach)
**Status:** Implemented
**Scope:** Replaces the static-photo hero (`components/home/Hero.tsx`) on the home page only.

## Concept

A dark navy poster (`#10192e`) inset on the site's cream paper. Inside it, a
**scroll-driven cosmic zoom** built from **9 AI-generated still images** —
atom → DNA → cell → eye → iris → deep space → Earth → solar system → galaxy —
composited as concentric layers that scale and cross-fade, with
**paper-design's image-dithering shader** (shaders.paper.design) applied to
every frame at display time. Full-color imagery under a fixed dot screen;
paper-colored type on top.

Every asset shares a **centered circular anchor** on a black background, so
each zoom-out transition reads as the previous subject receding into the
center of the next scale (the pupil becomes space, the solar system becomes a
star in the galaxy, etc.).

## What changed from v2

- **Scrubbed video → layered stills.** The user generated 9 matching stills
  instead of video segments (far more art control, ~580 KB total vs 10–20 MB).
  This is essentially v2's Appendix B contingency, promoted to the primary
  approach. All video/ffmpeg tooling is dropped.
- **Hand-rolled dither shader → paper-design's shader.** Per user decision,
  the dither pass is `imageDitheringFragmentShader` from
  `@paper-design/shaders` (pinned 0.0.77, the site's first runtime
  dependency). Their `ShaderMount` only accepts static images, so we drive
  the GLSL ourselves in a ~130-line WebGL2 mount that accepts a per-frame
  canvas texture (`components/home/ditherRenderer.ts`).
- **Ink/paper palette remap** is a guarded one-line patch appended to the
  shader string: `color = mix(INK, PAPER, color)` before `fragColor`, so
  black lands on ink navy, white on paper, hues in between survive.

## Architecture (as built)

- `heroScenes.ts` — the 9 scenes: image path + optional marker/statement/groups.
- `heroTimeline.ts` — pure math. Zoom coordinate `z` ∈ [0, 8.6]; scene *i*
  framed at `z = i`; `ZOOM_STEP = 3.4` per scene. Layer scale
  `3.4^(i−z)`, fade-in window `d ∈ [−1, −0.45]`, fade-out `d ∈ [0.55, 1.6]`.
  Headline/caption/finale opacity functions.
- `ditherRenderer.ts` — WebGL2 fullscreen-triangle mount of the paper
  fragment shader. Uniforms: cover fit, aspect matched to canvas (1:1 texel
  mapping), 8×8 Bayer, `pxSize 2`, `colorSteps 3`, `originalColors: true`.
  `preserveDrawingBuffer: true` (needed for reliable presentation/capture).
- `HeroJourney.tsx` — pinned sticky stage (~62vh scroll per z unit; less on
  mobile). Per rAF frame: scroll → `z` → composite layers onto an offscreen
  2D canvas (navy fill + `screen` blending, aspect-preserving cover draw,
  dpr capped 1.5) → upload to the dither pass → write text opacities
  directly to element styles. rAF gated by IntersectionObserver; redraws
  only when `z` changes; ResizeObserver resyncs sizes.

## Text behavior

- **Load (atom):** kicker + `<h1>` headline + sub + CTAs visible immediately
  (also the no-JS/SSR state). Corner marker `10⁻¹⁰ m`, scroll hint.
- **Scenes with captions** (DNA 10⁻⁸, cell 10⁻⁵, eye 10⁰, Earth 10⁷,
  solar system 10¹², galaxy 10²¹): mono scale marker + bold statement +
  group names, lower-left, linking to `/groups`. Iris and deep space are
  caption-less transitions.
- **Finale (z > 8.2):** centered tagline "…in the age of AI." + CTAs over the
  held galaxy; the galaxy caption clears out before it fades in.

## Fallbacks

- `prefers-reduced-motion`, WebGL2 unavailable, or any image load failure →
  static mode: no pin, galaxy still (dimmed, CSS `cover`) under the scrim
  with headline + CTAs.
- No-JS / pre-hydration: navy poster + headline + CTAs (canvas empty).

## Assets

`public/images/hero-journey/*.webp` — 9 stills, 1600 px, ~580 KB total,
regenerated from `/mnt/c/Users/techu/Downloads/*.jpeg` by
`scripts/prepare-hero-images.mjs` (sharp, devDependency). Prompt style for
future assets: centered circular subject, pure black background, navy/white/
cyan palette, no baked dithering/halftone/grain.

## Out of scope

Other home sections, other pages, sound, club-photo integration.
