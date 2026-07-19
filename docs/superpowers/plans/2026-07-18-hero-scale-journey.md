# Hero "Every Scale of Science" Scroll Journey — Implementation (v3, as built)

**Spec:** `docs/superpowers/specs/2026-07-18-hero-scale-journey-design.md` (v3)
**Status:** Implemented and verified 2026-07-18 (headless Chromium screenshots
across the scroll range, desktop 1440×900 + mobile 390×780, zero console errors).

v1 (image zoom-quilt + duotone) and v2 (scroll-scrubbed video + hand-rolled
dither) were superseded before implementation; v3 ships the layered-still
zoom under paper-design's image-dithering shader. See the spec for the
architecture. This file records what exists and how to work on it.

## Files

- `components/home/heroScenes.ts` — scene data (9 scenes, markers, statements, group names).
- `components/home/heroTimeline.ts` — pure zoom/opacity math (no DOM).
- `components/home/ditherRenderer.ts` — WebGL2 mount of `imageDitheringFragmentShader`
  from `@paper-design/shaders` (pinned 0.0.77) with per-frame canvas textures
  and the guarded ink/paper remap patch.
- `components/home/HeroJourney.tsx` + `.module.css` — pinned stage, scroll
  driver, compositor, text layers, static/reduced-motion fallback.
- `components/home/Hero.tsx` — thin wrapper (home page import unchanged).
- `scripts/prepare-hero-images.mjs` — regenerate `public/images/hero-journey/*.webp`
  from the source jpegs in the user's Downloads (sharp devDependency).
- `public/images/hero-journey/` — committed 1600px webp assets (~580 KB total).

## Dependencies

- Runtime: `@paper-design/shaders@0.0.77` (exact-pinned — the renderer
  string-patches the exported GLSL; verify the patch anchor before upgrading).
- Dev: `sharp` (asset prep only).

## Tuning knobs

- Look: `u_pxSize` (dot size), `u_colorSteps` (quantization), dither type —
  set in `ditherRenderer.ts`.
- Pacing: `ZOOM_STEP`, fade windows in `heroTimeline.ts`; scroll length in
  `.wrap` height (`HeroJourney.module.css`).
- Scenes: edit `heroScenes.ts`; add/remove entries and rerun the asset script.

## Verification recipe

Static export + headless Chromium (SwiftShader supports WebGL2):

```bash
npm run build && npx serve out -l 3111
# playwright: --no-sandbox --enable-unsafe-swiftshader, scroll the wrapper
# section through fractions of its height, screenshot, check console errors
```

Note: WSL headless Chromium needs `libnspr4`/`libnss3` (extract from .debs if
no sudo). `preserveDrawingBuffer: true` is required for screenshots to
capture the canvas.
