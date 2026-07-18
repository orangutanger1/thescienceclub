# The Science Club Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the static, multi-page showcase website for The Science Club per the design spec at `docs/superpowers/specs/2026-07-17-scienceclub-redesign-design.md`, deployed to Vercel.

**Architecture:** Next.js App Router with `output: 'export'` producing pure static HTML/CSS. All content lives in typed data files under `data/`; pages render from that data through a small set of shared components. Styling is CSS Modules plus a global stylesheet holding design tokens (CSS variables) and shared utility classes (`container`, `section`, `kicker`, `hairgrid`/`haircell`, `band`).

**Tech Stack:** Next.js 15, React 19, TypeScript, CSS Modules, `next/font/local` (self-hosted Open Sauce One + Peace Sans), Vercel.

## Global Constraints

- Light theme tokens, exact values: paper `#FDFDFC`, ink `#10192E`, accent `#1B4DFF`, muted `#6B7280`, hairline `#DCDCDA`, tint `#E8EDFF`.
- Peace Sans for headlines/stat numbers ONLY; Open Sauce One for everything else. Both self-hosted woff2 — never loaded from a CDN at runtime.
- Buttons and cards: **zero border-radius** everywhere. Uppercase letter-spaced button text.
- No Tailwind, no CSS-in-JS libraries, no test framework. Verification is `npm run build` passing plus visual checks in the dev server.
- Site is purely informational: no forms, no API routes, no client state beyond the mobile nav toggle and scroll-reveal.
- Max content width 1200px; homepage section spacing `clamp(80px, 12vw, 150px)`.
- Responsive to 360px-wide viewports.
- All images need `alt` text. External links get `target="_blank" rel="noopener noreferrer"`.
- Commit after every task (messages given per task). The repo already exists at `/home/matthewy/scienceclub` with `docs/` committed.
- The Next.js app lives at the **repo root** (`package.json` next to `docs/`).
- Verified real-world facts to preserve: club meets Saturdays 8pm Pacific; Astro Bowl Northwest Regional was Jan 10, 2026 in Bellevue, WA (now past — show as completed); California regionals TBA; tagline "Sparking a supernova of scientific breakthroughs in the age of AI."

---

### Task 1: Scaffold the Next.js project

**Files:**
- Create: `package.json`, `next.config.mjs`, `tsconfig.json`, `next-env.d.ts` (generated), `app/layout.tsx`, `app/globals.css` (minimal for now), `app/page.tsx`
- Modify: `.gitignore`

**Interfaces:**
- Produces: a building Next.js static-export app; `app/globals.css` exists for Task 2 to fill in; root layout for Task 6 to extend.

- [ ] **Step 1: Write config files**

`package.json`:

```json
{
  "name": "thescienceclub",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "serve": "npx serve@latest out"
  },
  "dependencies": {
    "next": "^15.3.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.6.0"
  }
}
```

`next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "out"]
}
```

Append to `.gitignore` (keep existing lines):

```
node_modules/
.next/
out/
.superpowers/
*.tsbuildinfo
next-env.d.ts
```

(`node_modules/`, `.next/`, `out/`, `.superpowers/` are already present from the spec commit — do not duplicate lines.)

- [ ] **Step 2: Write minimal app shell**

`app/globals.css` (placeholder — Task 2 replaces this entirely):

```css
:root { color-scheme: light; }
body { margin: 0; }
```

`app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Science Club',
  description:
    'Sparking a supernova of scientific breakthroughs in the age of AI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
export default function Home() {
  return <main>The Science Club</main>;
}
```

- [ ] **Step 3: Install and build**

Run: `npm install && npm run build`
Expected: build succeeds; `out/index.html` exists (`ls out/index.html`).

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json next.config.mjs tsconfig.json .gitignore app/
git commit -m "feat: scaffold Next.js static-export app"
```

---

### Task 2: Fonts and design tokens

**Files:**
- Create: `scripts/fetch-fonts.mjs`, `app/fonts.ts`, `app/fonts/` (woff2 files), `app/fonts/LICENSES.md`
- Modify: `app/globals.css` (full replacement), `app/layout.tsx`

**Interfaces:**
- Produces: `openSauce` and `peaceSans` exports from `app/fonts.ts` (each has `.variable`); CSS variables `--paper --ink --accent --muted --hairline --tint --font-body --font-display --container --section-gap`; global utility classes `container`, `section`, `kicker`, `hairgrid`, `haircell`, `band`, `visually-hidden` used by every later task.

- [ ] **Step 1: Write the font download script**

`scripts/fetch-fonts.mjs`:

```js
// Downloads Open Sauce One (400/500/700) and Peace Sans as woff2 from cdnfonts.
// Run once: node scripts/fetch-fonts.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'Mozilla/5.0' };
const FAMILIES = [
  { css: 'https://fonts.cdnfonts.com/css/open-sauce-one', keep: ['400', '500', '700'] },
  { css: 'https://fonts.cdnfonts.com/css/peace-sans', keep: ['400', '900'] },
];

mkdirSync('app/fonts', { recursive: true });

for (const fam of FAMILIES) {
  const css = await (await fetch(fam.css, { headers: UA })).text();
  // Match each @font-face block; skip italics; keep wanted weights.
  const blocks = css.match(/@font-face\s*{[^}]+}/g) ?? [];
  for (const block of blocks) {
    if (/font-style:\s*italic/.test(block)) continue;
    const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
    if (!weight || !fam.keep.includes(weight)) continue;
    const url = block.match(/url\(['"]?(https:[^'")]+\.woff2)['"]?\)/)?.[1];
    if (!url) continue;
    const name = url.split('/').pop();
    const buf = Buffer.from(await (await fetch(url, { headers: UA })).arrayBuffer());
    writeFileSync(`app/fonts/${name}`, buf);
    console.log(`saved app/fonts/${name} (weight ${weight})`);
  }
}
```

- [ ] **Step 2: Run it and normalize filenames**

Run: `node scripts/fetch-fonts.mjs && ls app/fonts/`
Expected: at least 3 Open Sauce One woff2 files (400/500/700) and 1 Peace Sans file. Rename to stable names:

```bash
cd app/fonts
# Inspect the downloaded names, then:
mv <open-sauce-regular-file>.woff2 OpenSauceOne-Regular.woff2
mv <open-sauce-medium-file>.woff2  OpenSauceOne-Medium.woff2
mv <open-sauce-bold-file>.woff2    OpenSauceOne-Bold.woff2
mv <peace-sans-file>.woff2         PeaceSans.woff2
cd ../..
```

**Fallback if cdnfonts blocks or 404s:** download Open Sauce One from its official GitHub repo (search "Open Sauce fonts github" — released free by Creative Sauce) and Peace Sans from FontLibrary/its official free release, then convert ttf→woff2 with `npx ttf2woff2 < in.ttf > out.woff2`. The stable filenames above are what matters.

Write `app/fonts/LICENSES.md` recording each font's source URL and license (Open Sauce: free/open license by Creative Sauce; Peace Sans: free for commercial use by Sergiy Tkachenko). Verify the license text you find at the source actually permits web embedding before proceeding.

- [ ] **Step 3: Write `app/fonts.ts`**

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

export const peaceSans = localFont({
  src: './fonts/PeaceSans.woff2',
  weight: '900',
  variable: '--font-peace',
  display: 'swap',
});
```

- [ ] **Step 4: Replace `app/globals.css` with the full design system**

```css
:root {
  color-scheme: light;
  --paper: #fdfdfc;
  --ink: #10192e;
  --accent: #1b4dff;
  --muted: #6b7280;
  --hairline: #dcdcda;
  --tint: #e8edff;
  --font-body: var(--font-sauce), system-ui, sans-serif;
  --font-display: var(--font-peace), 'Arial Black', sans-serif;
  --container: 1200px;
  --section-gap: clamp(80px, 12vw, 150px);
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 { margin: 0 0 0.5em; line-height: 1.1; }
h1, h2 { font-family: var(--font-display); font-weight: 900; }
h1 { font-size: clamp(2.4rem, 6vw, 4.2rem); }
h2 { font-size: clamp(1.8rem, 4vw, 2.8rem); }
h3 { font-size: 1.15rem; font-weight: 700; }
p { margin: 0 0 1em; }
a { color: var(--accent); }
img { max-width: 100%; height: auto; }

:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

/* ---------- utilities ---------- */
.container {
  max-width: var(--container);
  margin-inline: auto;
  padding-inline: 24px;
}

.section { margin-block: var(--section-gap); }

.kicker {
  display: block;
  color: var(--accent);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.muted { color: var(--muted); }

/* Continuous hairline grid: container draws top+left, cells draw right+bottom */
.hairgrid {
  display: grid;
  border-top: 1px solid var(--hairline);
  border-left: 1px solid var(--hairline);
}
.haircell {
  border-right: 1px solid var(--hairline);
  border-bottom: 1px solid var(--hairline);
  padding: 32px;
  transition: background 0.15s ease;
}
a.haircell { color: inherit; text-decoration: none; display: block; }
a.haircell:hover { background: var(--tint); }

/* Inverted feature band */
.band { background: var(--ink); color: #fff; }
.band .kicker { color: #8fa8ff; }
.band .muted { color: #aab2c5; }

.visually-hidden {
  position: absolute;
  width: 1px; height: 1px;
  margin: -1px; padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
```

- [ ] **Step 5: Wire fonts into `app/layout.tsx`**

Replace the `<html>`/`<body>` lines:

```tsx
import type { Metadata } from 'next';
import { openSauce, peaceSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Science Club',
  description:
    'Sparking a supernova of scientific breakthroughs in the age of AI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${openSauce.variable} ${peaceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Build and verify fonts load**

Run: `npm run build`
Expected: PASS. Then `npm run dev`, open http://localhost:3000 — "The Science Club" renders in Open Sauce (inspect computed `font-family` in devtools).

- [ ] **Step 7: Commit**

```bash
git add scripts/fetch-fonts.mjs app/fonts.ts app/fonts/ app/globals.css app/layout.tsx
git commit -m "feat: self-hosted fonts and design token system"
```

---

### Task 3: Harvest assets and external URLs from the current site

**Files:**
- Create: `scripts/harvest-assets.mjs`, `public/images/` tree, `data/site.ts`

**Interfaces:**
- Produces: `public/images/logo.png`, `public/images/hero.jpg`, `public/images/groups/<slug>.png` (12 files), `public/images/officers/<kebab-name>.jpg` (19 files), `public/images/media/` (book covers, sci-fi art); `data/site.ts` exporting `site` object `{ name, tagline, youtubeUrl, joinUrl, email }`. Group slugs must match Task 4's `data/groups.ts` slugs exactly.

- [ ] **Step 1: Write the harvest script**

`scripts/harvest-assets.mjs`:

```js
// Downloads every image from the current Google Sites pages into raw/ for
// manual sorting, and prints all external link URLs found.
// Run: node scripts/harvest-assets.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const PAGES = [
  'https://www.thescienceclub.org/',
  'https://www.thescienceclub.org/officers',
  'https://www.thescienceclub.org/astro-book-club',
  'https://www.thescienceclub.org/science-fiction',
];
const UA = { 'User-Agent': 'Mozilla/5.0' };
mkdirSync('raw', { recursive: true });

const seen = new Set();
for (const page of PAGES) {
  const html = await (await fetch(page, { headers: UA })).text();

  // Google Sites serves images from googleusercontent; strip size suffix, re-request large.
  const imgs = html.match(/https:\/\/lh\d+\.googleusercontent\.com\/[A-Za-z0-9_\-./=]+/g) ?? [];
  for (let url of imgs) {
    url = url.replace(/=w\d+.*$/, '') + '=w1600';
    if (seen.has(url)) continue;
    seen.add(url);
    const res = await fetch(url, { headers: UA });
    if (!res.ok) continue;
    const ext = (res.headers.get('content-type') ?? '').includes('png') ? 'png' : 'jpg';
    const name = `raw/${seen.size.toString().padStart(3, '0')}.${ext}`;
    writeFileSync(name, Buffer.from(await res.arrayBuffer()));
    console.log(`saved ${name}  <- ${page}`);
  }

  // External links (YouTube channel, join form, group sites, mailto):
  const links = html.match(/https?:\/\/(?!www\.thescienceclub|lh\d|fonts|ssl\.gstatic|www\.gstatic)[^"'\s<>]+/g) ?? [];
  console.log(`\n--- external links on ${page} ---`);
  [...new Set(links)].forEach((l) => console.log(l));
}
```

- [ ] **Step 2: Run it and sort assets manually**

Run: `node scripts/harvest-assets.mjs`
Expected: `raw/` fills with images; console lists external links.

Then sort by eye into (create the directories):

- `public/images/logo.png` — club logo
- `public/images/hero.jpg` — best wide photo for the hero (pick the sharpest, most people-filled wide shot; if nothing is wide/sharp enough, note it and use the homepage banner image as interim)
- `public/images/groups/<slug>.png` — the 12 group logos, using exactly these slugs: `bio-agents`, `climate-change-task-force`, `anti-aging`, `astrophysics`, `psychology`, `earth-science`, `ai-life-guardian`, `biomedical-engineering`, `ai-research`, `young-aerospace`, `genome-editing`, `ai-robotics`
- `public/images/officers/<kebab-name>.jpg` — e.g. `aiden-wu.jpg`, `jiayou-he.jpg` … (19 officers, names in Task 4)
- `public/images/media/` — book covers as `book-01.jpg`… and any sci-fi illustration
- `public/images/about.jpg` — a second good photo for the "What we do" section

Delete `raw/` when done (`rm -rf raw`). If any group logo or officer photo is missing from the harvest, create `docs/superpowers/plans/missing-assets.md` listing exactly what to request from the commissioner, and use `public/images/groups/_placeholder.png` (a 400×400 `#E8EDFF` square with the group's initials in ink — make it in any editor) so layouts never break.

- [ ] **Step 3: Write `data/site.ts` from the harvested links**

Fill the real URLs printed by the script (the YouTube channel link is in the current site's nav; a join form/email may be on the home or about content):

```ts
export const site = {
  name: 'The Science Club',
  tagline: 'Sparking a supernova of scientific breakthroughs in the age of AI.',
  youtubeUrl: '<real channel URL from harvest output>',
  joinUrl: '<join form URL from harvest output, else mailto:<club email>>',
  email: '<club contact email if found, else empty string>',
} as const;
```

If no join link or email surfaces anywhere on the current site, set `joinUrl` to the YouTube channel URL as interim, and add "join link" to `missing-assets.md` to ask the commissioner. Do not invent an address.

- [ ] **Step 4: Optimize images**

```bash
npx sharp-cli --input "public/images/**/*.{jpg,png}" --output public/images/ --format webp 2>/dev/null \
  || echo "sharp-cli variant failed — keep originals; Vercel serves them fine"
```

If the webp conversion works, update extensions in later data files to `.webp`; otherwise keep `.png`/`.jpg` (unoptimized originals are acceptable — spec's Lighthouse check in Task 16 is the gate).

- [ ] **Step 5: Commit**

```bash
git add scripts/harvest-assets.mjs public/images/ data/site.ts
git commit -m "feat: harvest brand assets and external URLs from current site"
```

---

### Task 4: Typed content data files

**Files:**
- Create: `data/types.ts`, `data/groups.ts`, `data/officers.ts`, `data/competitions.ts`, `data/media.ts`

**Interfaces:**
- Consumes: image paths from Task 3, `site` from `data/site.ts`.
- Produces: `groups: Group[]` (12), `officers: Officer[]` (19), `astroBowl`, `otherCompetitions`, `worldScienceStars`, `videos: Video[]`, `books: Book[]`, `sciFi` — the only content source every page task reads. Exact shapes below.

- [ ] **Step 1: Write `data/types.ts`**

```ts
export type Group = {
  slug: string;
  name: string;
  tagline: string;       // one line, shown on cards
  description: string;   // 1–2 sentences, shown on /groups
  logo: string;          // /images/groups/<slug>.png
  url?: string;          // external site if the group has one
};

export type Officer = {
  name: string;
  roles: string[];       // e.g. ['CEO'] or ['President, Bio Agents']
  photo: string;
};

export type CompetitionEvent = {
  name: string;
  date: string;          // human-readable, e.g. 'January 10, 2026'
  city: string;
  status: 'upcoming' | 'completed' | 'tba';
  url?: string;
};

export type Video = { id: string; title: string };   // id = YouTube video id
export type Book = { title: string; author: string; cover: string };
```

- [ ] **Step 2: Write `data/groups.ts`**

Descriptions below are draft copy — flag the whole file for commissioner review in the handoff notes. If the harvest (Task 3) found an external site for a group, add its `url`.

```ts
import type { Group } from './types';

export const groups: Group[] = [
  { slug: 'bio-agents', name: 'Bio Agents', tagline: 'Biology meets autonomous AI agents.', description: 'Explores how AI agents can accelerate biological research, from literature mining to experiment design.', logo: '/images/groups/bio-agents.png' },
  { slug: 'climate-change-task-force', name: 'Climate Change Task Force', tagline: 'Research for a changing planet.', description: 'Studies climate science and evaluates mitigation and adaptation strategies through student-led research.', logo: '/images/groups/climate-change-task-force.png' },
  { slug: 'anti-aging', name: 'Anti-Aging Research Group', tagline: 'The science of longevity.', description: 'Investigates the biology of aging and emerging longevity research, from senescence to gene therapies.', logo: '/images/groups/anti-aging.png' },
  { slug: 'astrophysics', name: 'Astrophysics Club', tagline: 'Stars, galaxies, and the physics between them.', description: 'Dives into stellar evolution, cosmology, and observational astronomy.', logo: '/images/groups/astrophysics.png' },
  { slug: 'psychology', name: 'Psychology Research Group', tagline: 'How minds work.', description: 'Explores cognitive science and behavioral research methods through studies designed by students.', logo: '/images/groups/psychology.png' },
  { slug: 'earth-science', name: 'Earth Science Club', tagline: 'From core to atmosphere.', description: 'Covers geology, oceanography, and atmospheric science with a focus on Earth systems.', logo: '/images/groups/earth-science.png' },
  { slug: 'ai-life-guardian', name: 'AI Life Guardian', tagline: 'AI in service of health and safety.', description: 'Builds and studies AI applications that protect and improve human life.', logo: '/images/groups/ai-life-guardian.png' },
  { slug: 'biomedical-engineering', name: 'Biomedical Engineering Group', tagline: 'Engineering for medicine.', description: 'Explores medical devices, prosthetics, and the engineering behind modern healthcare.', logo: '/images/groups/biomedical-engineering.png' },
  { slug: 'ai-research', name: 'AI Research Group', tagline: 'Understanding machine intelligence.', description: 'Studies machine learning fundamentals and the frontier of AI research.', logo: '/images/groups/ai-research.png' },
  { slug: 'young-aerospace', name: 'Young Aerospace Engineers Society', tagline: 'Reaching for orbit.', description: 'Covers rocketry, spacecraft design, and the engineering of flight.', logo: '/images/groups/young-aerospace.png' },
  { slug: 'genome-editing', name: 'Genome Editing & Genetic Engineering', tagline: 'Rewriting the code of life.', description: 'Explores CRISPR, gene therapy, and the science and ethics of genetic engineering.', logo: '/images/groups/genome-editing.png' },
  { slug: 'ai-robotics', name: 'AI Robotics', tagline: 'Intelligence in motion.', description: 'Combines robotics and AI, from control systems to embodied agents.', logo: '/images/groups/ai-robotics.png' },
];
```

- [ ] **Step 3: Write `data/officers.ts`**

Roles verbatim from the current site:

```ts
import type { Officer } from './types';

const p = (n: string) => `/images/officers/${n}.jpg`;

export const officers: Officer[] = [
  { name: 'Aiden Wu', roles: ['CEO'], photo: p('aiden-wu') },
  { name: 'Jiayou He', roles: ['COO', 'President, Earth Science Club'], photo: p('jiayou-he') },
  { name: 'Ryan Jian', roles: ['COO', 'President, Biomedical Engineering Group'], photo: p('ryan-jian') },
  { name: 'Scarlett Cheng', roles: ['CMO', 'President, Psychology Research Group'], photo: p('scarlett-cheng') },
  { name: 'Eason Xu', roles: ['CAO'], photo: p('eason-xu') },
  { name: 'Simon Li', roles: ['CFO'], photo: p('simon-li') },
  { name: 'Joyce Zhang', roles: ['President, AI Research Group', 'Climate Change Task Force'], photo: p('joyce-zhang') },
  { name: 'Lucas Fan', roles: ['President, Astrophysics Club'], photo: p('lucas-fan') },
  { name: 'Nicolette Yang', roles: ['President, Bio Agents', 'Climate Change Task Force'], photo: p('nicolette-yang') },
  { name: 'Raymond Shi', roles: ['President, Psychology Research Group'], photo: p('raymond-shi') },
  { name: 'Cindy Zhou', roles: ['President, AI Life Guardian'], photo: p('cindy-zhou') },
  { name: 'Alex Zuo', roles: ['President, Genome Editing & Genetic Engineering'], photo: p('alex-zuo') },
  { name: 'Ruben Jing', roles: ['President, Biomedical Engineering Group'], photo: p('ruben-jing') },
  { name: 'Kaihan Yang', roles: ['President, Young Aerospace Engineers Society'], photo: p('kaihan-yang') },
  { name: 'Logan Chiou', roles: ['President, AI Robotics'], photo: p('logan-chiou') },
  { name: 'Iris Chiou', roles: ['President, Anti-Aging Research Group'], photo: p('iris-chiou') },
  { name: 'David Wang', roles: ['President, Bio Agents'], photo: p('david-wang') },
  { name: 'Junyi Gao', roles: ['President, Bio Agents'], photo: p('junyi-gao') },
  { name: 'Bella Liu', roles: ['President, Psychology Research Group'], photo: p('bella-liu') },
];
```

- [ ] **Step 4: Write `data/competitions.ts`**

```ts
import type { CompetitionEvent } from './types';

export const astroBowl = {
  name: 'National Astro Bowl',
  pitch:
    'A quiz-bowl competition run by The Science Club covering Astronomy, Biology, Chemistry, Earth Science, and Physics. Teams of students face off in fast-paced rounds at regional events across the country.',
  subjects: ['Astronomy', 'Biology', 'Chemistry', 'Earth Science', 'Physics'],
  events: [
    { name: 'Northwest Regional', date: 'January 10, 2026', city: 'Bellevue, WA', status: 'completed' },
    { name: 'California Regionals', date: 'Dates TBA', city: 'California', status: 'tba' },
  ] satisfies CompetitionEvent[],
};

export const otherCompetitions = [
  { name: 'Science Bowl Prep', blurb: 'Training for the DOE National Science Bowl, led by professional educators and experienced high school volunteers.' },
  { name: 'Biology Bowl Prep', blurb: 'Focused preparation for biology quiz-bowl competitions.' },
  { name: 'Science Fair Coaching', blurb: 'Mentorship for students building original science fair projects.' },
];

export const worldScienceStars = {
  name: 'World Science Stars',
  blurb:
    'An annual ranking of high school and middle school science students based on performance in prestigious competitions.',
};
```

- [ ] **Step 5: Write `data/media.ts`**

Video ids: open the club's YouTube channel (URL in `data/site.ts`), copy the ids and titles of the 3 most recent uploads. Book covers: use the covers harvested in Task 3; read titles/authors off the cover images. Include at least 3 books; if a cover is unreadable, omit the book.

```ts
import type { Video, Book } from './types';

export const videos: Video[] = [
  // e.g. { id: 'dQw4w9WgXcQ', title: 'How CRISPR Actually Works' },
  // 3 most recent uploads from the channel — fill from the live channel.
];

export const books: Book[] = [
  // e.g. { title: 'A Brief History of Time', author: 'Stephen Hawking', cover: '/images/media/book-01.jpg' },
  // fill from harvested covers.
];

export const sciFi = {
  blurb:
    'Club members write original science fiction, share it at meetings, and submit standout stories to the Scholastic Art & Writing Awards.',
};
```

Both arrays MUST be non-empty before Task 13 starts — filling them is part of this task, not deferred. If the channel has fewer than 3 videos, include what exists.

- [ ] **Step 6: Typecheck via build**

Run: `npm run build`
Expected: PASS (data files compile; nothing imports them yet).

- [ ] **Step 7: Commit**

```bash
git add data/
git commit -m "feat: typed content data for groups, officers, competitions, media"
```

---

### Task 5: Core components — Button, SectionHeader, Reveal

**Files:**
- Create: `components/Button.tsx`, `components/Button.module.css`, `components/SectionHeader.tsx`, `components/Reveal.tsx`

**Interfaces:**
- Produces:
  - `Button({ href, variant?: 'solid'|'outline'|'outlineLight', arrow?: boolean, children })` — renders `<a>` for external/mailto, Next `<Link>` otherwise.
  - `SectionHeader({ kicker, title, intro?, light?: boolean })`.
  - `Reveal({ children, as?: keyof JSX.IntrinsicElements })` — client component; children fade/rise into view once.

- [ ] **Step 1: Write Button**

`components/Button.module.css`:

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 24px;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  border-radius: 0;
  transition: background 0.15s ease, color 0.15s ease;
}
.solid { background: var(--accent); color: #fff; }
.solid:hover { background: #1440d6; }
.outline { border: 1px solid var(--ink); color: var(--ink); background: transparent; }
.outline:hover { background: var(--ink); color: #fff; }
.outlineLight { border: 1px solid #fff; color: #fff; background: transparent; }
.outlineLight:hover { background: #fff; color: var(--ink); }
.arrow { transition: transform 0.15s ease; }
.btn:hover .arrow { transform: translateX(4px); }
```

`components/Button.tsx`:

```tsx
import Link from 'next/link';
import styles from './Button.module.css';

type Props = {
  href: string;
  variant?: 'solid' | 'outline' | 'outlineLight';
  arrow?: boolean;
  children: React.ReactNode;
};

export default function Button({ href, variant = 'solid', arrow = false, children }: Props) {
  const external = /^(https?:|mailto:)/.test(href);
  const cls = `${styles.btn} ${styles[variant]}`;
  const inner = (
    <>
      {children}
      {arrow && <span className={styles.arrow} aria-hidden="true">→</span>}
    </>
  );
  return external ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <Link className={cls} href={href}>{inner}</Link>
  );
}
```

- [ ] **Step 2: Write SectionHeader**

`components/SectionHeader.tsx` (uses global classes only — no module file):

```tsx
type Props = { kicker: string; title: string; intro?: string; light?: boolean };

export default function SectionHeader({ kicker, title, intro, light }: Props) {
  return (
    <header style={{ maxWidth: 720, marginBottom: 48 }}>
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {intro && (
        <p className="muted" style={{ fontSize: '1.05rem', marginBottom: 0, color: light ? undefined : undefined }}>
          {intro}
        </p>
      )}
    </header>
  );
}
```

(`light` exists so `.band` sections can pass it for future styling; the `.band .muted` global rule already recolors intros on dark backgrounds — the prop is accepted for call-site clarity but needs no logic. Keep the signature.)

- [ ] **Step 3: Write Reveal**

`components/Reveal.tsx`:

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';

export default function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(24px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      {children}
    </div>
  );
}
```

(The `prefers-reduced-motion` global rule kills the transition, and content still becomes visible because opacity lands at 1.)

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/
git commit -m "feat: Button, SectionHeader, Reveal core components"
```

---

### Task 6: Nav and Footer wired into the layout

**Files:**
- Create: `components/Nav.tsx`, `components/Nav.module.css`, `components/Footer.tsx`, `components/Footer.module.css`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `Button`, `site` from `data/site.ts`, `/images/logo.png`.
- Produces: `<Nav />` and `<Footer />` rendered on every page via the root layout. Nav links: Groups `/groups`, Competitions `/competitions`, Media `/media`, Officers `/officers`, About `/about`, plus Join button → `site.joinUrl`.

- [ ] **Step 1: Write Nav**

`components/Nav.module.css`:

```css
.nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(253, 253, 252, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--hairline);
}
.inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 68px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 0.9rem;
  text-transform: uppercase;
}
.brand img { width: 32px; height: 32px; object-fit: contain; }
.links { display: flex; align-items: center; gap: 28px; list-style: none; margin: 0; padding: 0; }
.links a {
  color: var(--ink);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 500;
}
.links a:hover { color: var(--accent); }
.joinWrap { display: flex; align-items: center; gap: 16px; }
.burger {
  display: none;
  background: none;
  border: 1px solid var(--ink);
  padding: 8px 10px;
  font: inherit;
  cursor: pointer;
}
@media (max-width: 860px) {
  .links {
    display: none;
    position: absolute;
    top: 68px;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    background: var(--paper);
    border-bottom: 1px solid var(--hairline);
    padding: 8px 24px 16px;
  }
  .links.open { display: flex; }
  .links li { width: 100%; }
  .links a { display: block; padding: 12px 0; }
  .burger { display: block; }
}
```

`components/Nav.tsx`:

```tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import Button from './Button';
import { site } from '@/data/site';
import styles from './Nav.module.css';

const LINKS = [
  ['Groups', '/groups'],
  ['Competitions', '/competitions'],
  ['Media', '/media'],
  ['Officers', '/officers'],
  ['About', '/about'],
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <img src="/images/logo.png" alt="" />
          The Science Club
        </Link>
        <ul className={`${styles.links} ${open ? styles.open : ''}`}>
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)}>{label}</Link>
            </li>
          ))}
        </ul>
        <div className={styles.joinWrap}>
          <Button href={site.joinUrl}>Join</Button>
          <button
            className={styles.burger}
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: Write Footer**

`components/Footer.module.css`:

```css
.footer { margin-top: var(--section-gap); padding: 64px 0 40px; }
.grid { display: flex; flex-wrap: wrap; gap: 40px; justify-content: space-between; }
.footer h3 { font-size: 0.82rem; letter-spacing: 0.12em; text-transform: uppercase; color: #8fa8ff; }
.footer ul { list-style: none; margin: 0; padding: 0; }
.footer li { margin-bottom: 8px; }
.footer a { color: #fff; text-decoration: none; font-size: 0.9rem; }
.footer a:hover { color: #8fa8ff; }
.legal { margin-top: 48px; font-size: 0.8rem; color: #aab2c5; }
```

`components/Footer.tsx`:

```tsx
import Link from 'next/link';
import { site } from '@/data/site';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`band ${styles.footer}`}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <h3>The Science Club</h3>
            <p style={{ maxWidth: 320, color: '#aab2c5', fontSize: '0.9rem' }}>{site.tagline}</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/groups">Research Groups</Link></li>
              <li><Link href="/competitions">Competitions</Link></li>
              <li><Link href="/media">Media</Link></li>
            </ul>
          </div>
          <div>
            <h3>Club</h3>
            <ul>
              <li><Link href="/officers">Officers</Link></li>
              <li><Link href="/about">About & Join</Link></li>
              <li><a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a></li>
            </ul>
          </div>
        </div>
        <p className={styles.legal}>© {new Date().getFullYear()} The Science Club.</p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Wire into layout**

`app/layout.tsx` body becomes:

```tsx
<body>
  <Nav />
  {children}
  <Footer />
</body>
```

with `import Nav from '@/components/Nav';` and `import Footer from '@/components/Footer';` added.

- [ ] **Step 4: Visual check and build**

Run: `npm run dev` → check sticky nav, mobile burger at <860px (open/close), footer.
Run: `npm run build` — PASS.

- [ ] **Step 5: Commit**

```bash
git add components/Nav* components/Footer* app/layout.tsx
git commit -m "feat: sticky nav and footer in root layout"
```

---

### Task 7: Homepage hero and stat bar

**Files:**
- Create: `components/home/Hero.tsx`, `components/home/Hero.module.css`, `components/home/StatBar.tsx`, `components/home/StatBar.module.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `Button`, `site`, `groups`, `officers`, `/images/hero.jpg`.
- Produces: `<Hero />`, `<StatBar />` used only by `app/page.tsx`.

- [ ] **Step 1: Write Hero**

`components/home/Hero.module.css`:

```css
.hero {
  position: relative;
  min-height: min(82vh, 780px);
  display: flex;
  align-items: flex-end;
}
.bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(253, 253, 252, 1) 0%,
    rgba(253, 253, 252, 0.82) 30%,
    rgba(253, 253, 252, 0.25) 65%,
    rgba(253, 253, 252, 0.05) 100%
  );
}
.inner { position: relative; padding-block: 96px 72px; }
.inner h1 { max-width: 800px; }
.sub { max-width: 560px; font-size: 1.1rem; }
.ctas { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 32px; }
```

`components/home/Hero.tsx`:

```tsx
import Button from '@/components/Button';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <img
        className={styles.bg}
        src="/images/hero.jpg"
        alt="Science Club members at a club event"
      />
      <div className={styles.scrim} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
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
```

- [ ] **Step 2: Write StatBar**

`components/home/StatBar.module.css`:

```css
.grid { grid-template-columns: repeat(4, 1fr); }
.cell { text-align: center; padding: 28px 16px; }
.num {
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(1.8rem, 3.5vw, 2.6rem);
  line-height: 1;
}
.label {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  margin-top: 8px;
}
@media (max-width: 700px) { .grid { grid-template-columns: repeat(2, 1fr); } }
```

`components/home/StatBar.tsx`:

```tsx
import { groups } from '@/data/groups';
import { officers } from '@/data/officers';
import styles from './StatBar.module.css';

const STATS = [
  [String(groups.length), 'Research Groups'],
  ['Weekly', 'Saturday Meetings'],
  ['4+', 'Competitions'],
  [String(officers.length), 'Student Officers'],
] as const;

export default function StatBar() {
  return (
    <div className="container" style={{ marginTop: 0 }}>
      <dl className={`hairgrid ${styles.grid}`} style={{ margin: 0 }}>
        {STATS.map(([num, label]) => (
          <div key={label} className={`haircell ${styles.cell}`}>
            <dt className={`${styles.label}`}>{label}</dt>
            <dd className={styles.num} style={{ margin: 0 }}>{num}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
```

(Note: `dt` renders after `dd` visually via CSS order? No — keep source order `dt` then `dd` but style identically; screen readers read label then number, which is correct. Visually the number appears below the label; if the mockup order — number above label — is preferred, set `.cell { display: flex; flex-direction: column-reverse; }` in the module.)

Add `.cell { display: flex; flex-direction: column-reverse; }` to `StatBar.module.css` so numbers sit above labels as in the wireframe.

- [ ] **Step 3: Compose in `app/page.tsx`**

```tsx
import Hero from '@/components/home/Hero';
import StatBar from '@/components/home/StatBar';

export default function Home() {
  return (
    <main>
      <Hero />
      <StatBar />
    </main>
  );
}
```

- [ ] **Step 4: Visual check and build**

`npm run dev` → hero photo edge-to-edge, headline readable over gradient, stat bar hairlines continuous. Check at 360px width. `npm run build` — PASS.

- [ ] **Step 5: Commit**

```bash
git add components/home/ app/page.tsx
git commit -m "feat: homepage hero and stat bar"
```

---

### Task 8: Homepage — What We Do + Research Groups preview

**Files:**
- Create: `components/home/WhatWeDo.tsx`, `components/home/WhatWeDo.module.css`, `components/home/GroupsPreview.tsx`, `components/home/GroupsPreview.module.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Reveal`, `Button`, `groups`, `/images/about.jpg`.

- [ ] **Step 1: Write WhatWeDo**

`components/home/WhatWeDo.module.css`:

```css
.grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 64px;
  align-items: center;
}
.grid img { width: 100%; object-fit: cover; aspect-ratio: 4 / 3; }
.meet {
  border-left: 2px solid var(--accent);
  padding-left: 20px;
  margin-top: 28px;
  font-size: 0.95rem;
}
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; gap: 32px; } }
```

`components/home/WhatWeDo.tsx`:

```tsx
import Reveal from '@/components/Reveal';
import styles from './WhatWeDo.module.css';

export default function WhatWeDo() {
  return (
    <section className={`container section`}>
      <Reveal>
        <div className={styles.grid}>
          <div>
            <span className="kicker">What we do</span>
            <h2>Real science, run by students.</h2>
            <p className="muted">
              Members meet online every week to dig into important scientific
              concepts and developments — then put them to work through
              research groups, competitions, writing, and video.
            </p>
            <p className={styles.meet}>
              <strong>Weekly meetings:</strong> Saturdays, 8:00 pm Pacific —
              open to middle and high school students everywhere.
            </p>
          </div>
          <img src="/images/about.jpg" alt="Club members during a meeting" />
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 2: Write GroupsPreview**

`components/home/GroupsPreview.module.css`:

```css
.grid { grid-template-columns: repeat(3, 1fr); }
.logo { width: 48px; height: 48px; object-fit: contain; margin-bottom: 16px; }
.cell h3 { margin-bottom: 4px; }
.cell p { font-size: 0.9rem; margin: 0; }
.arrow { color: var(--accent); margin-top: 12px; display: inline-block; }
.more { margin-top: 40px; }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
```

`components/home/GroupsPreview.tsx`:

```tsx
import Link from 'next/link';
import Button from '@/components/Button';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { groups } from '@/data/groups';
import styles from './GroupsPreview.module.css';

export default function GroupsPreview() {
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Research Groups"
          title="Twelve teams. One mission."
          intro="Student-led groups affiliated with the club, each digging deep into its own corner of science."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {groups.slice(0, 6).map((g) => (
            <Link key={g.slug} href="/groups" className={`haircell ${styles.cell}`}>
              <img className={styles.logo} src={g.logo} alt="" />
              <h3>{g.name}</h3>
              <p className="muted">{g.tagline}</p>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <div className={styles.more}>
          <Button href="/groups" variant="outline" arrow>View all {groups.length} groups</Button>
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 3: Add to `app/page.tsx`** after `<StatBar />`:

```tsx
<WhatWeDo />
<GroupsPreview />
```

with imports.

- [ ] **Step 4: Check + build + commit**

`npm run dev` visual check (hover tint on cells, reveal animation). `npm run build` — PASS.

```bash
git add components/home/ app/page.tsx
git commit -m "feat: homepage what-we-do and groups preview sections"
```

---

### Task 9: Homepage — Astro Bowl band + competitions strip

**Files:**
- Create: `components/home/AstroBowlBand.tsx`, `components/home/AstroBowlBand.module.css`, `components/home/CompetitionsStrip.tsx`, `components/home/CompetitionsStrip.module.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Button`, `Reveal`, `astroBowl`, `otherCompetitions`, `worldScienceStars` from `data/competitions.ts`.

- [ ] **Step 1: Write AstroBowlBand**

`components/home/AstroBowlBand.module.css`:

```css
.band { padding-block: 96px; }
.grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 64px; }
.eventList { list-style: none; margin: 0; padding: 0; border-top: 1px solid #2a3552; }
.eventList li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #2a3552;
  font-size: 0.92rem;
}
.status { font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: #8fa8ff; }
.subjects { display: flex; flex-wrap: wrap; gap: 8px; margin: 24px 0 32px; padding: 0; list-style: none; }
.subjects li {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 6px 12px;
  border: 1px solid #2a3552;
  color: #aab2c5;
}
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; gap: 32px; } }
```

`components/home/AstroBowlBand.tsx`:

```tsx
import Button from '@/components/Button';
import { astroBowl } from '@/data/competitions';
import styles from './AstroBowlBand.module.css';

export default function AstroBowlBand() {
  return (
    <section className={`band section ${styles.band}`} style={{ marginBottom: 0 }}>
      <div className={`container ${styles.grid}`}>
        <div>
          <span className="kicker">Flagship competition</span>
          <h2>{astroBowl.name}</h2>
          <p className="muted">{astroBowl.pitch}</p>
          <ul className={styles.subjects}>
            {astroBowl.subjects.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <Button href="/competitions" variant="outlineLight" arrow>
            Competition details
          </Button>
        </div>
        <div>
          <h3 style={{ color: '#8fa8ff', textTransform: 'uppercase', fontSize: '0.82rem', letterSpacing: '0.12em' }}>
            Regionals
          </h3>
          <ul className={styles.eventList}>
            {astroBowl.events.map((e) => (
              <li key={e.name}>
                <span>{e.name} — {e.city}</span>
                <span className={styles.status}>{e.status === 'tba' ? 'TBA' : e.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Write CompetitionsStrip**

`components/home/CompetitionsStrip.module.css`:

```css
.grid { grid-template-columns: repeat(4, 1fr); }
.cell h3 { font-size: 1rem; }
.cell p { font-size: 0.88rem; margin: 0; }
@media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
```

`components/home/CompetitionsStrip.tsx`:

```tsx
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { otherCompetitions, worldScienceStars } from '@/data/competitions';
import styles from './CompetitionsStrip.module.css';

export default function CompetitionsStrip() {
  const items = [...otherCompetitions, worldScienceStars];
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Beyond Astro Bowl"
          title="Train. Compete. Rank."
          intro="Preparation programs led by professional educators and experienced high school volunteers."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {items.map((c) => (
            <Link key={c.name} href="/competitions" className={`haircell ${styles.cell}`}>
              <h3>{c.name}</h3>
              <p className="muted">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 3: Add to `app/page.tsx`** after `<GroupsPreview />`:

```tsx
<AstroBowlBand />
<CompetitionsStrip />
```

- [ ] **Step 4: Check + build + commit**

`npm run dev` — navy band spans full width, chips render, event list aligned. `npm run build` — PASS.

```bash
git add components/home/ app/page.tsx
git commit -m "feat: homepage Astro Bowl band and competitions strip"
```

---

### Task 10: Homepage — media preview + join CTA

**Files:**
- Create: `components/home/MediaPreview.tsx`, `components/home/MediaPreview.module.css`, `components/home/JoinCta.tsx`, `components/home/JoinCta.module.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeader`, `Button`, `Reveal`, `videos` from `data/media.ts`, `site`.

- [ ] **Step 1: Write MediaPreview**

`components/home/MediaPreview.module.css`:

```css
.grid { grid-template-columns: repeat(3, 1fr); }
.thumb { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; margin-bottom: 16px; background: var(--tint); }
.cell p { font-size: 0.9rem; margin: 0; }
@media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
```

`components/home/MediaPreview.tsx`:

```tsx
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { videos } from '@/data/media';
import styles from './MediaPreview.module.css';

export default function MediaPreview() {
  const latest = videos[0];
  const cells = [
    {
      title: 'YouTube Channel',
      blurb: 'Student-made explainers on astrophysics, gene editing, AI, and more.',
      img: latest ? `https://i.ytimg.com/vi/${latest.id}/hqdefault.jpg` : undefined,
    },
    { title: 'Astro Book Club', blurb: 'Reading and discussing the best of popular science and science fiction.' },
    { title: 'Science Fiction', blurb: 'Original stories written by members, submitted to the Scholastic Art & Writing Awards.' },
  ];
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Media"
          title="Science, published."
          intro="What the club makes when it isn't competing."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {cells.map((c) => (
            <Link key={c.title} href="/media" className={`haircell ${styles.cell}`}>
              {c.img && <img className={styles.thumb} src={c.img} alt="" />}
              <h3>{c.title}</h3>
              <p className="muted">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
```

(The YouTube thumbnail is the one external asset; `i.ytimg.com` is a static image host, acceptable. If offline rendering matters later, save the thumbnail into `public/images/media/` and swap the src.)

- [ ] **Step 2: Write JoinCta**

`components/home/JoinCta.module.css`:

```css
.wrap { text-align: center; padding-block: 32px; }
.wrap h2 { font-size: clamp(2rem, 5vw, 3.4rem); max-width: 760px; margin-inline: auto; }
.wrap p { max-width: 480px; margin-inline: auto; }
.btn { margin-top: 24px; }
```

`components/home/JoinCta.tsx`:

```tsx
import Button from '@/components/Button';
import Reveal from '@/components/Reveal';
import { site } from '@/data/site';
import styles from './JoinCta.module.css';

export default function JoinCta() {
  return (
    <section className={`container section ${styles.wrap}`}>
      <Reveal>
        <span className="kicker">Join us</span>
        <h2>Your breakthrough starts on a Saturday night.</h2>
        <p className="muted">
          Open to middle and high school students everywhere. Show up curious.
        </p>
        <div className={styles.btn}>
          <Button href={site.joinUrl} arrow>Join The Science Club</Button>
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 3: Final `app/page.tsx`**

```tsx
import Hero from '@/components/home/Hero';
import StatBar from '@/components/home/StatBar';
import WhatWeDo from '@/components/home/WhatWeDo';
import GroupsPreview from '@/components/home/GroupsPreview';
import AstroBowlBand from '@/components/home/AstroBowlBand';
import CompetitionsStrip from '@/components/home/CompetitionsStrip';
import MediaPreview from '@/components/home/MediaPreview';
import JoinCta from '@/components/home/JoinCta';

export default function Home() {
  return (
    <main>
      <Hero />
      <StatBar />
      <WhatWeDo />
      <GroupsPreview />
      <AstroBowlBand />
      <CompetitionsStrip />
      <MediaPreview />
      <JoinCta />
    </main>
  );
}
```

- [ ] **Step 4: Full homepage visual pass + build + commit**

`npm run dev` — scroll the whole page at desktop, 768px, 360px. `npm run build` — PASS.

```bash
git add components/home/ app/page.tsx
git commit -m "feat: complete homepage with media preview and join CTA"
```

---

### Task 11: Interior page shell + /groups page

**Files:**
- Create: `components/PageHeader.tsx`, `app/groups/page.tsx`, `app/groups/groups.module.css`

**Interfaces:**
- Consumes: `groups`, `SectionHeader` pattern.
- Produces: `PageHeader({ kicker, title, intro? })` — the shared interior-page header used by Tasks 12–15.

- [ ] **Step 1: Write PageHeader**

`components/PageHeader.tsx`:

```tsx
type Props = { kicker: string; title: string; intro?: string };

export default function PageHeader({ kicker, title, intro }: Props) {
  return (
    <header className="container" style={{ paddingTop: 96, maxWidth: 'var(--container)' }}>
      <div style={{ maxWidth: 760 }}>
        <span className="kicker">{kicker}</span>
        <h1>{title}</h1>
        {intro && <p className="muted" style={{ fontSize: '1.1rem' }}>{intro}</p>}
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Write /groups**

`app/groups/groups.module.css`:

```css
.grid { grid-template-columns: repeat(3, 1fr); margin-top: 56px; }
.logo { width: 56px; height: 56px; object-fit: contain; margin-bottom: 16px; }
.cell p { font-size: 0.9rem; }
.ext { font-size: 0.82rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
@media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
```

`app/groups/page.tsx`:

```tsx
import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { groups } from '@/data/groups';
import styles from './groups.module.css';

export const metadata: Metadata = {
  title: 'Research Groups — The Science Club',
  description: 'Twelve student-led research groups affiliated with The Science Club, from astrophysics to genome editing.',
};

export default function GroupsPage() {
  return (
    <main>
      <PageHeader
        kicker="Research Groups"
        title="Twelve teams. One mission."
        intro="Affiliated research groups are student-led teams that meet on their own cadence to go deep on one field. Any member can join a group — or pitch a new one."
      />
      <div className="container section" style={{ marginTop: 0 }}>
        <div className={`hairgrid ${styles.grid}`}>
          {groups.map((g) => (
            <div key={g.slug} className={`haircell ${styles.cell}`}>
              <img className={styles.logo} src={g.logo} alt={`${g.name} logo`} />
              <h3>{g.name}</h3>
              <p className="muted">{g.description}</p>
              {g.url && (
                <a className={styles.ext} href={g.url} target="_blank" rel="noopener noreferrer">
                  Visit site →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Check + build + commit**

`npm run dev` → /groups shows all 12 with logos. `npm run build` — PASS.

```bash
git add components/PageHeader.tsx app/groups/
git commit -m "feat: interior page header and research groups page"
```

---

### Task 12: /competitions page

**Files:**
- Create: `app/competitions/page.tsx`, `app/competitions/competitions.module.css`

**Interfaces:**
- Consumes: `PageHeader`, `astroBowl`, `otherCompetitions`, `worldScienceStars`, `Button`, `site`.

- [ ] **Step 1: Write the page**

`app/competitions/competitions.module.css`:

```css
.eventTable { width: 100%; border-collapse: collapse; margin-top: 24px; }
.eventTable th, .eventTable td {
  text-align: left;
  padding: 14px 16px;
  border: 1px solid var(--hairline);
  font-size: 0.92rem;
}
.eventTable th {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  background: var(--tint);
}
.status { font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 700; }
.upcoming { color: var(--accent); }
.completed { color: var(--muted); }
.subjects { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; list-style: none; margin: 24px 0; }
.subjects li {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 6px 12px;
  border: 1px solid var(--hairline);
  color: var(--muted);
}
.prepGrid { grid-template-columns: repeat(2, 1fr); }
@media (max-width: 700px) { .prepGrid { grid-template-columns: 1fr; } }
```

`app/competitions/page.tsx`:

```tsx
import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import SectionHeader from '@/components/SectionHeader';
import { astroBowl, otherCompetitions, worldScienceStars } from '@/data/competitions';
import styles from './competitions.module.css';

export const metadata: Metadata = {
  title: 'Competitions — The Science Club',
  description: 'The National Astro Bowl, Science Bowl and Biology Bowl prep, science fair coaching, and the World Science Stars ranking.',
};

export default function CompetitionsPage() {
  return (
    <main>
      <PageHeader
        kicker="Competitions"
        title="National Astro Bowl"
        intro={astroBowl.pitch}
      />
      <div className="container" style={{ marginTop: 24 }}>
        <ul className={styles.subjects}>
          {astroBowl.subjects.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <table className={styles.eventTable}>
          <thead>
            <tr><th>Regional</th><th>Location</th><th>Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            {astroBowl.events.map((e) => (
              <tr key={e.name}>
                <td>{e.name}</td>
                <td>{e.city}</td>
                <td>{e.date}</td>
                <td>
                  <span className={`${styles.status} ${e.status === 'completed' ? styles.completed : styles.upcoming}`}>
                    {e.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="container section">
        <SectionHeader
          kicker="Preparation programs"
          title="Train with us."
          intro="Professional educators and experienced high school volunteers prepare members for national competitions."
        />
        <div className={`hairgrid ${styles.prepGrid}`}>
          {otherCompetitions.map((c) => (
            <div key={c.name} className="haircell">
              <h3>{c.name}</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>{c.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeader
          kicker="Rankings"
          title={worldScienceStars.name}
          intro={worldScienceStars.blurb}
        />
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Check + build + commit**

`npm run dev` → table renders with statuses; `npm run build` — PASS.

```bash
git add app/competitions/
git commit -m "feat: competitions page"
```

---

### Task 13: /media page

**Files:**
- Create: `app/media/page.tsx`, `app/media/media.module.css`

**Interfaces:**
- Consumes: `PageHeader`, `SectionHeader`, `Button`, `videos`, `books`, `sciFi`, `site`. Requires `videos` and `books` non-empty (Task 4 Step 5).

- [ ] **Step 1: Write the page**

`app/media/media.module.css`:

```css
.videoGrid { grid-template-columns: repeat(3, 1fr); }
.videoGrid img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; margin-bottom: 12px; }
.videoGrid h3 { font-size: 0.95rem; margin: 0; }
.bookGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 24px; }
.bookGrid img { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border: 1px solid var(--hairline); }
.bookGrid figcaption { font-size: 0.82rem; margin-top: 8px; }
.cta { margin-top: 32px; }
@media (max-width: 860px) { .videoGrid { grid-template-columns: 1fr; } }
```

`app/media/page.tsx`:

```tsx
import type { Metadata } from 'next';
import Button from '@/components/Button';
import PageHeader from '@/components/PageHeader';
import SectionHeader from '@/components/SectionHeader';
import { books, sciFi, videos } from '@/data/media';
import { site } from '@/data/site';
import styles from './media.module.css';

export const metadata: Metadata = {
  title: 'Media — The Science Club',
  description: 'The Science Club YouTube channel, Astro Book Club reading list, and original science fiction by members.',
};

export default function MediaPage() {
  return (
    <main>
      <PageHeader
        kicker="Media"
        title="Science, published."
        intro="Videos, books, and stories — what the club makes when it isn't competing."
      />

      <section className="container section">
        <SectionHeader
          kicker="YouTube"
          title="The Science Club Channel"
          intro="Student-made explainers on astrophysics, gene editing, AI, and more."
        />
        <div className={`hairgrid ${styles.videoGrid}`}>
          {videos.map((v) => (
            <a
              key={v.id}
              className="haircell"
              href={`https://www.youtube.com/watch?v=${v.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" />
              <h3>{v.title}</h3>
            </a>
          ))}
        </div>
        <div className={styles.cta}>
          <Button href={site.youtubeUrl} variant="outline" arrow>Visit the channel</Button>
        </div>
      </section>

      <section className="container section">
        <SectionHeader
          kicker="Astro Book Club"
          title="What we're reading"
          intro="Popular science and science fiction, discussed together."
        />
        <div className={styles.bookGrid}>
          {books.map((b) => (
            <figure key={b.title} style={{ margin: 0 }}>
              <img src={b.cover} alt={`${b.title} cover`} />
              <figcaption>
                <strong>{b.title}</strong>
                <span className="muted"> — {b.author}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeader kicker="Science Fiction" title="Original stories" intro={sciFi.blurb} />
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Check + build + commit**

`npm run dev` → thumbnails load, book covers grid wraps cleanly. `npm run build` — PASS.

```bash
git add app/media/
git commit -m "feat: media page"
```

---

### Task 14: /officers page

**Files:**
- Create: `app/officers/page.tsx`, `app/officers/officers.module.css`

**Interfaces:**
- Consumes: `PageHeader`, `officers`.

- [ ] **Step 1: Write the page**

`app/officers/officers.module.css`:

```css
.grid { grid-template-columns: repeat(4, 1fr); margin-top: 56px; }
.cell { padding: 0; }
.cell img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  filter: grayscale(1);
  transition: filter 0.2s ease;
}
.cell:hover img { filter: none; }
.meta { padding: 16px 20px 20px; }
.meta h3 { margin: 0 0 4px; font-size: 1rem; }
.meta p { margin: 0; font-size: 0.82rem; }
@media (max-width: 1000px) { .grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 700px) { .grid { grid-template-columns: repeat(2, 1fr); } }
```

`app/officers/page.tsx`:

```tsx
import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { officers } from '@/data/officers';
import styles from './officers.module.css';

export const metadata: Metadata = {
  title: 'Officers — The Science Club',
  description: 'The student officers who run The Science Club and its research groups.',
};

export default function OfficersPage() {
  return (
    <main>
      <PageHeader
        kicker="Officers"
        title="Run by students."
        intro="The leadership team behind the club and its research groups."
      />
      <div className="container section" style={{ marginTop: 0 }}>
        <div className={`hairgrid ${styles.grid}`}>
          {officers.map((o) => (
            <div key={o.name} className={`haircell ${styles.cell}`}>
              <img src={o.photo} alt={`Portrait of ${o.name}`} />
              <div className={styles.meta}>
                <h3>{o.name}</h3>
                <p className="muted">{o.roles.join(' · ')}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Check + build + commit**

`npm run dev` → grayscale→color hover works; grid drops to 2 columns on phones. `npm run build` — PASS.

```bash
git add app/officers/
git commit -m "feat: officers page"
```

---

### Task 15: /about page

**Files:**
- Create: `app/about/page.tsx`, `app/about/about.module.css`

**Interfaces:**
- Consumes: `PageHeader`, `Button`, `site`.

- [ ] **Step 1: Write the page**

`app/about/about.module.css`:

```css
.facts { grid-template-columns: repeat(3, 1fr); margin-block: 56px; }
.facts h3 { font-size: 0.78rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent); }
.facts p { margin: 0; font-size: 0.95rem; }
.joinBand { padding-block: 80px; text-align: center; }
.joinBand h2 { max-width: 640px; margin-inline: auto; }
@media (max-width: 860px) { .facts { grid-template-columns: 1fr; } }
```

`app/about/page.tsx`:

```tsx
import type { Metadata } from 'next';
import Button from '@/components/Button';
import PageHeader from '@/components/PageHeader';
import { site } from '@/data/site';
import styles from './about.module.css';

export const metadata: Metadata = {
  title: 'About & Join — The Science Club',
  description: 'What The Science Club is, how weekly meetings work, and how to join.',
};

export default function AboutPage() {
  return (
    <main>
      <PageHeader
        kicker="About"
        title="A club for the scientifically obsessed."
        intro={site.tagline}
      />
      <div className="container">
        <p style={{ maxWidth: 720 }}>
          The Science Club welcomes middle and high school students passionate
          about biology, chemistry, physics, astronomy, earth science,
          environmental science, computer science, engineering, medicine, and
          AI. Members discuss important scientific concepts and developments
          each week, then put ideas into practice through research groups,
          competitions, writing, and video.
        </p>
        <div className={`hairgrid ${styles.facts}`}>
          <div className="haircell">
            <h3>When we meet</h3>
            <p>Every Saturday, 8:00 pm Pacific, online.</p>
          </div>
          <div className="haircell">
            <h3>Who can join</h3>
            <p>Any middle or high school student, anywhere.</p>
          </div>
          <div className="haircell">
            <h3>What it costs</h3>
            <p>Nothing — just curiosity and a Saturday evening.</p>
          </div>
        </div>
      </div>
      <section className={`band ${styles.joinBand}`}>
        <div className="container">
          <span className="kicker">Ready?</span>
          <h2>Join the next meeting.</h2>
          <div style={{ marginTop: 24 }}>
            <Button href={site.joinUrl} arrow>Join The Science Club</Button>
          </div>
          {site.email && (
            <p className="muted" style={{ marginTop: 24, marginBottom: 0 }}>
              Questions? <a href={`mailto:${site.email}`} style={{ color: '#8fa8ff' }}>{site.email}</a>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
```

Note: "What it costs — Nothing" is an assumption; confirm with the commissioner during review and edit the cell if the club charges dues.

- [ ] **Step 2: Check + build + commit**

`npm run dev` → facts grid, join band. `npm run build` — PASS.

```bash
git add app/about/
git commit -m "feat: about and join page"
```

---

### Task 16: Metadata, favicon, 404, sitemap, final QA

**Files:**
- Create: `app/icon.png`, `app/not-found.tsx`, `app/sitemap.ts`, `public/robots.txt`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: everything prior.

- [ ] **Step 1: Favicon + OG metadata**

Copy the logo: `cp public/images/logo.png app/icon.png` (Next serves it as favicon automatically).

Extend `app/layout.tsx` metadata:

```tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://www.thescienceclub.org'),
  title: { default: 'The Science Club', template: '%s' },
  description: 'Sparking a supernova of scientific breakthroughs in the age of AI.',
  openGraph: {
    title: 'The Science Club',
    description: 'Sparking a supernova of scientific breakthroughs in the age of AI.',
    images: ['/images/hero.jpg'],
    type: 'website',
  },
};
```

- [ ] **Step 2: 404 page**

`app/not-found.tsx`:

```tsx
import Button from '@/components/Button';

export default function NotFound() {
  return (
    <main className="container section" style={{ textAlign: 'center', paddingBlock: 120 }}>
      <span className="kicker">404</span>
      <h1>Lost in space.</h1>
      <p className="muted">That page doesn&apos;t exist.</p>
      <div style={{ marginTop: 24 }}>
        <Button href="/" arrow>Back home</Button>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Sitemap + robots**

`app/sitemap.ts`:

```ts
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.thescienceclub.org';
  return ['', '/groups', '/competitions', '/media', '/officers', '/about'].map((p) => ({
    url: `${base}${p}/`,
  }));
}
```

`public/robots.txt`:

```
User-agent: *
Allow: /
Sitemap: https://www.thescienceclub.org/sitemap.xml
```

- [ ] **Step 4: QA pass**

1. `npm run build && npm run serve` → click every nav link, footer link, and card on the served static build; confirm no 404s (except intentionally hitting a bad URL to see the 404 page — note: static export serves `404.html`).
2. Check all external links open in new tabs.
3. Devtools responsive mode: 360px, 768px, 1024px, 1440px on every page.
4. Run Lighthouse (Chrome devtools, Navigation mode) on `/` and `/groups`: performance, accessibility, best practices, SEO all ≥90. Fix whatever it flags (most likely: image sizes — re-export oversized images smaller; missing alt text — add it).
5. Keyboard-tab through the homepage: focus visible on nav links, buttons, cards.

- [ ] **Step 5: Commit**

```bash
git add app/icon.png app/not-found.tsx app/sitemap.ts public/robots.txt app/layout.tsx
git commit -m "feat: metadata, favicon, 404, sitemap, QA fixes"
```

---

### Task 17: GitHub + Vercel deployment

**Files:** none (operations only)

- [ ] **Step 1: Push to GitHub**

```bash
gh repo create thescienceclub --private --source . --push
```

(If `gh` isn't authenticated: `gh auth login` first — interactive, run via `! gh auth login` in the prompt.)

- [ ] **Step 2: Deploy on Vercel**

Option A (CLI): `npx vercel --prod` and follow prompts (framework auto-detected; output dir `out`).
Option B (dashboard): vercel.com → New Project → import the GitHub repo → deploy with default Next.js settings.

Expected: a live `*.vercel.app` URL serving the site.

- [ ] **Step 3: Verify production**

Open the vercel.app URL: check `/`, `/groups/`, `/competitions/`, `/media/`, `/officers/`, `/about/`, fonts loading (no FOUT to system fonts), OG preview via https://www.opengraph.xyz or a Discord paste.

- [ ] **Step 4: Record handoff notes**

Create `docs/handoff.md`:

```markdown
# Handoff notes

- Live preview: <vercel.app URL>
- To update content: edit files in `data/` (groups, officers, competitions,
  media, site links), commit, push — Vercel redeploys automatically.
- Domain: in the Vercel project settings → Domains, add thescienceclub.org;
  give the club the DNS records Vercel shows (A / CNAME).
- Copy needing commissioner review: group descriptions in `data/groups.ts`,
  "What it costs" cell in `app/about/page.tsx`, competition dates in
  `data/competitions.ts` (Bellevue Jan 10 2026 shown as completed; CA TBA),
  plus anything in `docs/superpowers/plans/missing-assets.md` if it exists.
```

Commit:

```bash
git add docs/handoff.md
git commit -m "docs: deployment handoff notes"
git push
```

---

## Self-Review Notes

- **Spec coverage:** six pages (Tasks 7–15), design tokens/fonts (Task 2), hairline grid + buttons + band (Tasks 2, 5), stat bar (7), Astro Bowl band (9), media previews (10, 13), grayscale officer hover (14), meta/OG/sitemap/404 (16), Lighthouse ≥90 + 360px responsive + link check (16), Vercel + domain handoff (17). Assets + external URLs (3), typed data (4). Out-of-scope items untouched.
- **Known judgment calls:** YouTube thumbnails load from i.ytimg.com (documented, swappable); draft copy flagged for commissioner review in handoff notes; harvest steps are manual-in-the-loop by necessity.
