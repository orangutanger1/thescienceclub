# Hero "Every Scale of Science" Scroll Journey — Design

**Date:** 2026-07-18
**Status:** Approved by user
**Scope:** Replaces the current static-photo hero (`components/home/Hero.tsx`) on the home page only. All other home sections are unchanged.

## Concept

The hero opens on an atom with the club's main headline visible immediately. Scrolling zooms continuously outward through six scenes — micro to macro, "scale of the universe" style. Each scene carries a short statement tied to the club group(s) that study that scale. The journey ends on a galaxy with the club's general tagline and the CTA buttons.

The hero doubles as a tour of the club's groups: each scene's statement links to the relevant group.

## Scene sequence

| # | Scene | Scale marker | Statement theme | Group(s) represented |
|---|-------|--------------|-----------------|----------------------|
| 1 | Atom / DNA helix | 10⁻⁹ m | Rewriting the code of life | Genome Editing & Genetic Engineering |
| 2 | Living cell | 10⁻⁵ m | Biology, longevity, AI-accelerated research | Bio Agents, Anti-Aging Research Group |
| 3 | Human figure (mind & body) | 10⁰ m | How minds work; engineering for medicine | Psychology Research Group, Biomedical Engineering Group, AI Life Guardian |
| 4 | Earth from orbit | 10⁷ m | A changing planet, core to atmosphere | Earth Science Club, Climate Change Task Force |
| 5 | Rocket / solar system | 10¹² m | Reaching for orbit | Young Aerospace Engineers Society |
| 6 | Galaxy | 10²¹ m | Stars, galaxies, and the physics between them | Astrophysics Club |
| — | Finale | — | "Sparking a supernova of scientific breakthroughs in the age of AI" + CTAs | Whole club; "age of AI" covers AI Research Group and AI Robotics |

Decisions baked into the sequence:

- **No insect step.** No group studies that scale; five transitions is already a substantial scroll.
- **Human scale is a rendered figure** (not a treated club photo) — same art style as the other scenes, zero coherence risk.
- **AI groups have no physical scale** — they are represented by the finale tagline, not a scene.

## Text behavior

- **On load (scene 1):** full headline ("Sparking a supernova of scientific breakthroughs.") + kicker overlaid on the atom. The message is instant; no scrolling required to understand the page. A subtle "scroll" affordance hints at the journey.
- **Scenes 2–6:** headline gives way to per-scene captions — a kicker-style scale marker (e.g. `10⁻⁵ m`) plus one bold statement line. Captions sit lower-left, matching the current hero's text placement. Each caption links to its group page (`/groups`).
- **Finale (on the galaxy):** the full headline returns, with the existing CTA buttons (Explore Groups / National Astro Bowl).

## Animation mechanics

- Hero section **pins** while ~5 viewport-heights of scroll drive the animation. Scroll-scrubbed and reversible — the user controls the pace.
- **Zoom-quilt transitions:** each image is generated so its full frame appears as a small detail near the center of the next image. On scroll (a continuous camera pull-back), scene N shrinks from 1× toward ~0.16× at frame center while fading out, and scene N+1 — entering blown up at ~6× so its center detail aligns with scene N — shrinks down to 1×. A slight blur at each hand-off midpoint hides imperfect seams — continuity is read from motion, not pixel-perfect stitching.
- **Implementation:** CSS `position: sticky` pinning + a single rAF-throttled scroll listener driving a pure timeline function (progress → per-layer scale/opacity/blur). No external animation library — the site currently has zero runtime deps beyond Next/React, and the sequencing is linear scrub math that GSAP would not simplify. Images are plain `<img>`/`<div>` layers animated with `transform: scale()` and `opacity` — GPU-composited, no canvas.
- Captions fade in/out keyed to scroll progress windows per scene.

## Visual treatment

- Six AI-generated images in **one consistent painterly art direction**, generated as a matched set.
- All frames graded to a **duotone of the brand palette**: navy ink `#10192e` shadows, paper white `#fdfdfc` highlights, electric blue `#1b4dff` accents.
- A **fixed screen-space grain overlay** (does not scale with the images) adds print-like texture and unifies frames.
- **No per-image dithering** — dither patterns shimmer/moiré when scaled, which is the core mechanic here. The grain overlay is fixed in screen space specifically to avoid this.
- Each image generated with a **safe center zone** so vertical (mobile) crops keep the subject and the embedded next-scale detail.

## Fallbacks & accessibility

- **`prefers-reduced-motion`:** no pinning, no zoom. The hero renders the galaxy frame with headline + CTAs — equivalent to today's static hero.
- **Mobile:** same journey, shorter scroll distance, center-cropped images.
- **No-JS / slow load:** scene 1 (atom) renders immediately as a plain image with headline and CTAs; the animation is progressive enhancement.
- Captions/headline maintain contrast against the duotone backgrounds (scrim if needed); focus and keyboard behavior unchanged (links/buttons remain real anchors).

## Performance budget

- Six images at ~1600px wide, AVIF with WebP fallback. Duotone compresses very well; target **150–250 KB total**.
- Scene 1 preloaded (it is the LCP image); scenes 2–6 lazy-loaded on first scroll intent.
- Animation uses only `transform`/`opacity` (compositor-only properties).

## Out of scope

- Other home-page sections, other pages, nav/footer.
- Sound, autoplay video, WebGL.
- Real club photo integration (explicitly decided against for the human scene).
