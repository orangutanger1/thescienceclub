# The Science Club — Website Redesign Design Spec

**Date:** 2026-07-17
**Replaces:** current Google Sites site at https://www.thescienceclub.org/

## Purpose

A custom multi-page showcase site for The Science Club — a club for middle and high
school students ("Sparking a supernova of scientific breakthroughs in the age of AI").
The site's job is to showcase everything the club does — affiliated research groups,
competitions, and media — and establish credibility with students, parents, schools,
and partners.

- **Purely informational.** No forms, logins, or on-site registration. All actions
  (join, register) link out to the club's existing channels (Google Forms / email).
- **Maintained by the developer** (Matthew) directly in code — no CMS.
- **Deployed** as a static site on Vercel; the club points `thescienceclub.org` DNS
  at it when ready.

## Design direction

Palantir-inspired **structure** (sharp rectangular buttons, disciplined grids,
generous spacing, uppercase technical labels) on a **light theme** — not Palantir's
dark corporate mood.

### Palette — "Cosmic Blue"

| Token | Value | Use |
|---|---|---|
| paper | `#FDFDFC` | page background |
| ink | `#10192E` | headings, body text, inverted bands |
| accent | `#1B4DFF` | buttons, labels, links, hovers |
| muted | `#6B7280` | secondary text |
| hairline | `#DCDCDA` | grid borders, dividers |
| tint | `#E8EDFF` | chips, hover fills |

Ink navy doubles as the background for occasional inverted "feature bands"
(Astro Bowl section, footer) — the only dark moments on the site.

### Typography

- **Peace Sans** — headlines and stat numbers only. Big and rare.
- **Open Sauce (One)** — everything else: body, nav, cards, buttons.
- Section pattern: small blue uppercase letter-spaced label → large Peace Sans
  heading → muted intro line.
- Both fonts **self-hosted as woff2** in `public/fonts/` — no CDN dependency.

### Components

- **Buttons:** sharp rectangles, zero border-radius, uppercase letter-spaced text.
  Primary = solid blue with `→` that nudges on hover. Secondary = 1px ink outline
  (inverts to white outline on dark bands).
- **Hairline grid:** the site-wide card pattern — cells sharing 1px `hairline`
  borders in a continuous grid; hover tints a cell with `tint`. Used for research
  groups, competitions, media, officers, and the stat bar.
- **Spacing:** ~120–160px between homepage sections; max-width ~1200px, 12-column
  grid; large left-aligned section headers.
- **Motion:** restrained — subtle fade/rise on scroll entry, hover tints/lifts,
  nothing bouncy.

## Site map

Six pages. Nav: logo + wordmark left; Groups, Competitions, Media, Officers, About;
solid blue **Join** button right. Sticky, white, hairline bottom border.

### Home `/`

1. **Full-bleed hero** — edge-to-edge photo with a light gradient rising from the
   bottom so ink text stays readable. Blue kicker ("For middle & high school
   scientists"), Peace Sans headline ("Sparking a supernova of scientific
   breakthroughs."), buttons: **Explore Groups →** (primary), **National Astro
   Bowl** (outline). Hero image: best available wide club photo; fallback is a
   composite/space-imagery blend chosen during the build.
2. **Stat bar** — hairline strip: 12 research groups · weekly meetings ·
   competitions · YouTube videos (exact numbers confirmed during content work).
3. **What we do** — mission paragraph + Saturday 8pm PT meeting cadence, two
   columns with photo.
4. **Research Groups preview** — hairline grid of 6 groups, "View all 12 →".
5. **Astro Bowl feature band** — inverted navy section: pitch, upcoming regionals
   (Bellevue Jan 10 2026; California TBD), outline-on-dark button.
6. **Competitions strip** — Science Bowl, Biology Bowl, Science Fair prep, World
   Science Stars as compact hairline cells.
7. **Media preview** — three cells: YouTube (latest thumbnail), Astro Book Club,
   Science Fiction writing.
8. **Join CTA + footer** — big Peace Sans closing line, blue Join button
   (external link), navy footer with nav links and contact.

### Interior pages

Shared header pattern: blue kicker, Peace Sans title, one-line intro. No hero
images.

- **`/groups`** — all 12 affiliated research groups (Bio Agents, Climate Change
  Task Force, Anti-Aging Research Group, Astrophysics Club, Psychology Research
  Group, Earth Science Club, AI Life Guardian, Biomedical Engineering Group, AI
  Research Group, Young Aerospace Engineers Society, Genome Editing & Genetic
  Engineering, AI Robotics) in a hairline grid: logo, name, 1–2 sentence
  description, external link if any. Intro explains what affiliation means and
  how to start/join a group.
- **`/competitions`** — Astro Bowl headliner (what it is, subjects, regionals as
  a hairline event table with date/city/status, past results if available); then
  Science Bowl / Biology Bowl / Science Fair prep; then World Science Stars.
- **`/media`** — three sections: YouTube (latest videos + channel button), Astro
  Book Club (reads as covers grid), Science Fiction (program description,
  Scholastic Art & Writing Awards mention, sample stories if shareable).
- **`/officers`** — hairline grid: photo, name, role, optional one-liner.
  Grayscale-to-color hover treatment if photo quality is inconsistent.
- **`/about`** — mission, meeting logistics, who can join, brief history, Join
  link-out. Doubles as the contact page.

## Architecture

- **Stack:** Next.js (App Router), TypeScript, `output: 'export'` → pure static
  HTML/CSS. CSS Modules + design tokens as CSS variables. No Tailwind.
- **Layout:**
  - `app/` — the six routes
  - `components/` — Nav, Footer, Button, SectionHeader, HairlineGrid, StatBar,
    FeatureBand, etc.
  - `data/` — `groups.ts`, `officers.ts`, `competitions.ts`, `media.ts`: typed
    arrays; updating content = editing one entry.
  - `public/fonts/`, `public/images/`
- **Assets:** club logo, group logos, and photos pulled from the current Google
  Site where quality allows; gaps collected from the club. Images served as
  optimized webp.
- **Deployment:** GitHub → Vercel auto-deploy. Site lives on a vercel.app URL for
  review until the club points `thescienceclub.org` at Vercel.

## Quality bar

- Responsive to 360px-wide viewports.
- Semantic HTML, alt text on all images, visible focus states.
- Per-page meta titles/descriptions + OG tags for link previews.
- Lighthouse ≥90 in performance/accessibility/best-practices/SEO.
- Verification: `next build` passes, internal/external link check, visual review
  at mobile/tablet/desktop breakpoints. No test framework — static informational
  site.

## Out of scope

- CMS or admin UI, forms, registration, logins, analytics dashboards.
- Dark mode toggle (single light theme).
- Blog/news system (can be a later addition if the club wants one).
