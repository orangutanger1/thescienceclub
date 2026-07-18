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

**Interim used:** the club logo (`public/images/logo.png`) on a plain white
background, copied to `public/images/hero.jpg`. (Corrected from an earlier
draft of this doc, which incorrectly described this as the logo "flattened
onto a dark background" — the committed file is white-background.)

The brief's fallback instruction for this case was "use the homepage banner
image as interim." No distinct wide banner photo exists on the live
homepage — the only banner-like image present in the homepage HTML (its
`og:image`/`itemprop=image` meta tags) is the same circular club logo, so
the logo was in fact the only banner-like image available, and using it
satisfies the brief's fallback rule as written.

**Ask:** a wide, sharp, people-filled photo from a real club meeting, event,
or competition for the homepage hero.

## 2. About / "What we do" photo (`public/images/about.jpg`)

Same issue — no second candid/event photo was available in the harvest.

**Interim used:** same club-logo-on-white-background image, copied to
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

## 4. Officer headshots stuck at low resolution

The original harvest rewrote all officer photo URLs to request `=w1600`
from Google's `sitesv-images-rt` CDN, but the CDN caps output at each
photo's true stored resolution — it does not upscale. Re-verified on
2026-07-17 by re-fetching the live `/officers` page, re-deriving each
officer's signed image URL fresh (these URLs are short-lived/single-use),
and requesting each with `=w1600`, `=s1600`, `=s0`, `=w0`, `=w9999`, and no
suffix at all. Every variant returned byte-identical native resolution for
these five officers — confirming there is no larger version available on
the CDN, not a harvest bug:

| Officer | File | Best available resolution |
|---|---|---|
| Joyce Zhang | `public/images/officers/joyce-zhang.jpg` | 208×208 |
| Jiayou He | `public/images/officers/jiayou-he.jpg` | 288×288 |
| Nicolette Yang | `public/images/officers/nicolette-yang.jpg` | 308×308 |
| Eason Xu | `public/images/officers/eason-xu.jpg` | 313×313 |
| Raymond Shi | `public/images/officers/raymond-shi.jpg` | 495×495 |

These will look visibly blurrier than the other 14 officer photos (900–1600px)
when rendered at the officer grid's up-to-~300px CSS width on retina
displays. The current files already hold the best resolution obtainable from
the source site.

**Ask:** a higher-resolution headshot (ideally ≥600px square) for each of
Joyce Zhang, Jiayou He, Nicolette Yang, Eason Xu, and Raymond Shi.

## 5. Astro Book Club titles/authors (`data/media.ts`)

The live `/astro-book-club` page has no book titles or authors anywhere in
its HTML — it only says "Click on the book cover to see club members'
reviews," with no picks actually listed. The 2 harvested "book cover"
images (`public/images/media/book-01.jpg`, `book-02.jpg`) are generic
AI-illustrated artwork reading only "THE SCIENCE CLUB," not real book
jackets with an identifiable title/author.

**Interim used:** both entries in `data/media.ts` `books` are captioned as
what the images actually are — club-made cover art, not real books
(`title: 'The Science Club (cover art I)'` / `'The Science Club (cover art
II)'`, `author: 'Original club artwork'`) — rather than inventing
plausible-sounding real book titles/authors, and rather than leaving a
"TBD" placeholder in user-visible copy. Only 2 entries are included since
only 2 covers were harvested — no third book was invented.

**Ask:** the real current/past book picks (title + author) for the Astro
Book Club, to replace the placeholder text.

---

No placeholder `_placeholder.png` files were needed for group logos or
officer photos — all 12 + 19 were recovered from the harvest.
