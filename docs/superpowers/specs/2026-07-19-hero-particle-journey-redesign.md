# Hero Particle Journey Redesign + Home Cleanups — Design Spec

Date: 2026-07-19
Status: Approved (design), pending spec review

## Motivation

The current hero (`components/home/HeroJourney.tsx`) fakes a scale-of-the-universe
zoom by scaling nine flat WebP photos with `pow(3.4, i−z)` and cross-fading them
with `screen` blend, then running the result through an 8×8 ordered dither shader.
It reads as crude for four reasons:

1. `screen` blend makes overlapping photos ghost/wash out — two images visible at once.
2. No parallax or perspective; every layer scales from center at one rate. It is a
   slideshow zoom, not depth.
3. The dither (`pxSize 2`, 3 color steps) turns busy photos to mud.
4. `z` snaps directly to scroll, so at the end of the 533vh pin the sticky releases
   and the next section jumps in abruptly.

The "Powers of Ten" scale concept is good and stays. The execution is replaced.

## Goals

- Rebuild the hero as a **genuine 3D particle journey** (real depth/parallax, seamless
  morphs between scales), keeping the ink/paper **dither poster** look on-brand.
- Make the scroll **decelerate smoothly** and hand off to the next section without an
  abrupt stop (the scale.com feel), with no heavy dependency.
- Replace the GroupsPreview grid with an **orbital ring of the 12 clubs**.
- Home-page cleanups: remove the National Astro Bowl band, remove
  "Train. Compete. Rank.", remove Peace Sans, and recolor gray fonts.

## Non-Goals

- No redesign of interior pages beyond the global font/color token changes.
- No change to the reduced-motion / no-WebGL static fallback strategy (kept).
- No new copywriting beyond the CTA/title edits listed here.

---

## 1. Hero — WebGL scale journey (rebuild)

### Engine
- Real 3D via **`ogl`** (~10 kb gzipped) rather than three.js (~150 kb) to keep the
  marketing site light. If `ogl` proves limiting, raw WebGL2 is the fallback; three.js
  is a last resort and must be flagged before adoption.
- One continuous **camera dolly** driven by scroll progress travels outward through
  procedural GPU point-clouds representing successive scales:
  atom → molecule → DNA helix → cell field → tissue → Earth/orbit → solar system →
  starfield → galaxy spiral.
- Point positions are generated on the GPU (or uploaded once as buffers); scales
  **morph** into one another (points redistribute / fade between stages) so there is no
  photo-swap seam. Points at varying z drift at different rates → real parallax.

### Look
- The particle render is piped through the **existing ink/paper dither shader**
  (`ditherRenderer.ts` palette remap kept: black→ink `#10192e`, white→paper `#fdfdfc`).
- Dither tuned **lighter** so particle detail survives: raise `u_pxSize` and/or
  `u_colorSteps` from the current `pxSize 2` / 3 steps. Exact values tuned during
  implementation against the particle render.

### Text / structure (minimal)
- Opening **headline** ("Sparking a supernova of scientific breakthroughs.") over the
  atom start; fades out as the journey begins. Also the no-JS / pre-hydration state.
- **No** mid-journey captions, statements, scale markers, or group lists (removed).
- **Finale** (over the frozen galaxy) stays **plain text + CTAs**: the finale headline
  plus the two CTAs below. The orbit is a *separate* section, NOT embedded in the finale.

### CTAs (headline and finale)
- Primary: `Explore Groups →` → `/groups`.
- Secondary: `Competitions` → `/competitions`.
- The two "National Astro Bowl" buttons are removed.

### Fallback
- `prefers-reduced-motion: reduce` or WebGL unavailable → keep the current static galaxy
  poster (`STATIC_FALLBACK_SRC`) with the headline + CTAs. Same code path as today.

---

## 2. Scroll feel — remove the abrupt stop

- Scroll position sets a **target** progress. A `requestAnimationFrame` loop **lerps**
  `current → target` each frame (e.g. `current += (target − current) * k`), so the camera
  **decelerates** instead of snapping to the scroll value. This is the scale.com inertia,
  achieved without a smooth-scroll dependency (no Lenis).
- **Graceful handoff:** extend the finale tail; as the sticky pin releases, the poster
  scales down slightly and/or its edges fade so the following section (StatBar) emerges
  underneath rather than jump-cutting in.
- The scroll-length math (`.wrap` height, `Z_MAX`) is re-derived for the new journey; the
  pinned-section + sticky structure is retained.

---

## 3. Clubs orbit — replaces GroupsPreview

- Replace the current 6-card `GroupsPreview` grid with an **orbital ring of all 12 clubs**
  (`data/groups.ts`), each club a logo node positioned on a circle.
- **Slow auto-rotation.** Hover a node → pause rotation + reveal that club's name/label
  and lift focus. Click a node → the club's `url` if present, else `/groups`.
- **Center: an `Explore Groups →` button** (the "learn more" hub) linking to `/groups`.
- Responsive: on narrow screens the ring shrinks/reflows (e.g. tighter radius or a static
  two-row arc) so logos never collide or overflow.
- `prefers-reduced-motion: reduce` → static ring, no spin; hover still labels.
- This is a DOM/CSS component (logos + transforms), independent of the hero WebGL canvas.

---

## 4. Global token + cleanup changes

### 4a. Remove Peace Sans → Open Sauce only
- Delete the `peaceSans` export in `app/fonts.ts` and the `PeaceSans.woff2` asset.
- Remove the `peaceSans` import and `peaceSans.variable` class in `app/layout.tsx`.
- In `app/globals.css`, collapse `--font-display` to Open Sauce:
  `--font-display: var(--font-sauce), system-ui, sans-serif;`
  (Keeping the `--font-display` token means every existing `var(--font-display)` usage —
  `h1/h2`, `HeroJourney` finale, `StatBar` — resolves to Open Sauce with no further edits.)
- Note: Open Sauce ships weights 400/500/700; `font-weight: 900` usages will synthesize or
  cap at 700. Acceptable per "just Open Sauce."

### 4b. Gray fonts → `rgb(199,199,199)`
- Change gray **font** tokens/values to `rgb(199,199,199)` (= `#c7c7c7`):
  - `app/globals.css` `--muted: #6b7280` → `rgb(199,199,199)` (covers all `.muted` text,
    StatBar, competitions page, etc. via the token).
  - `.band .muted` `#aab2c5` → `rgb(199,199,199)`.
  - `components/Footer.module.css` `.legal` `#aab2c5` → `rgb(199,199,199)`.
- **Not** changed: blue accents (`#8fa8ff`, `--accent`), pure white (`#fff`), the paper
  translucent whites on the dark hero poster (`rgba(253,253,252,…)`), and non-font grays
  (`--hairline` borders, `grayscale()` image filter).
- Accessibility note: `#c7c7c7` on the cream `--paper` background is low contrast
  (below WCAG AA for body text). Applied per explicit request; flagged here.

### 4c. Remove National Astro Bowl band
- Remove `<AstroBowlBand />` and its import from `app/page.tsx`. The
  `components/home/AstroBowlBand.*` files may be left in place (unused) or deleted;
  deletion preferred to avoid dead code.

### 4d. CompetitionsStrip header
- Remove the `title="Train. Compete. Rank."`.
- Replace the now-orphaned `kicker="Beyond Astro Bowl"` header. Proposed:
  `kicker="Competitions"`, `title="Train with the best."` — editable by the user.

---

## Affected files (initial map)

- `components/home/HeroJourney.tsx` — rewritten (particle journey, minimal text, new CTAs,
  scroll lerp, handoff).
- `components/home/HeroJourney.module.css` — updated for the above.
- `components/home/heroScenes.ts`, `heroTimeline.ts` — replaced/re-derived for the particle
  camera path (photo-scene list retired).
- `components/home/ditherRenderer.ts` — dither params tuned for particles.
- New: particle geometry/shader module(s) for the journey.
- `components/home/GroupsPreview.tsx` (+ `.module.css`) — replaced by the orbital ring
  component (rename or new `ClubsOrbit` component).
- `app/page.tsx` — remove `AstroBowlBand`.
- `components/home/CompetitionsStrip.tsx` — header edit.
- `app/fonts.ts`, `app/layout.tsx`, `app/globals.css` — Peace Sans removal, gray recolor.
- `components/Footer.module.css` — gray recolor.
- Delete: `app/fonts/PeaceSans.woff2`, `components/home/AstroBowlBand.*`.
- `package.json` — add `ogl`.

## Open items / assumptions

- `ogl` chosen pending a size/feasibility check at implementation start.
- CompetitionsStrip replacement copy is a proposal, not final.
- Retired hero WebP assets under `public/images/hero-journey/` can be deleted once the
  particle journey lands (or kept only for the static fallback poster).
