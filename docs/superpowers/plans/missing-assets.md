# Missing assets — to request from the commissioner

Harvested from https://www.thescienceclub.org/ (home, /officers, /astro-book-club,
/science-fiction) on 2026-07-17 via `scripts/harvest-assets.mjs`. All 12 group
logos and all 19 officer headshots were found and placed — nothing is missing
there. Two items need real replacements:

## 1. Hero photo (`public/images/hero.jpg`)

No wide/candid photo of the club (members, events, meetings) exists anywhere
on the current Google Sites pages — only the circular club logo, 12 group
logo badges, 19 square officer headshots, 5 "program" icon graphics (Science
Competitions, World Science Stars, National Astro Bowl, Astro Book Club,
Science Fiction Writing), and 3 AI-generated book-cover/illustration images.
None of these work well as a wide hero banner.

**Interim used:** the club logo (`public/images/logo.png`), flattened onto a
dark background, copied to `public/images/hero.jpg`.

**Ask:** a wide, sharp, people-filled photo from a real club meeting, event,
or competition for the homepage hero.

## 2. About / "What we do" photo (`public/images/about.jpg`)

Same issue — no second candid/event photo was available in the harvest.

**Interim used:** same club-logo-on-dark-background image, copied to
`public/images/about.jpg`.

**Ask:** a second real photo (members working, a meeting, a competition) for
the "What we do" section.

## 3. Join link / contact email

No join form URL and no contact email address appear anywhere in the HTML of
the four harvested pages (checked for `mailto:`, `docs.google.com/forms`,
and general "join"/"contact" text — none found).

**Interim used in `data/site.ts`:** `joinUrl` is set to the club's YouTube
channel URL (`https://www.youtube.com/channel/UCB45Fba3KLtYfN4pkou-68g`) as
a stand-in call-to-action, and `email` is left as an empty string. No address
was invented.

**Ask:** the real join-form URL (e.g. a Google Form) and/or a club contact
email address.

---

No placeholder `_placeholder.png` files were needed for group logos or
officer photos — all 12 + 19 were recovered from the harvest.
