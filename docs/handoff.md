# Handoff notes

- Live preview: https://scienceclub-one.vercel.app
- GitHub repo: https://github.com/orangutanger1/thescienceclub (private)
- To update content: edit files in `data/` (groups, officers, competitions,
  media, site links), commit, then run `npx vercel --prod`. (The Vercel
  project was created via CLI; to get automatic redeploys on git push,
  connect the GitHub repo in the Vercel dashboard → Project → Settings →
  Git.)
- Domain: `thescienceclub.org` and `www.thescienceclub.org` are already
  attached to the Vercel project. DNS currently points at Google Sites
  (Google Cloud DNS nameservers), so whoever manages the club's DNS must
  update these records for the new site to go live on the real domain:
  - Apex: `A` record, name `@`, value `64.29.17.1`
  - `CNAME` record, name `www`, value `c9c06a669888c7b3.vercel-dns-017.com.`
    (currently points to `ghs.googlehosted.com` — Google Sites)
  - Alternatively, switch the domain's nameservers to `ns1.vercel-dns.com` /
    `ns2.vercel-dns.com` and Vercel manages everything.
- Copy needing commissioner review: group descriptions in `data/groups.ts`,
  "What it costs" cell in `app/about/page.tsx`, competition dates in
  `data/competitions.ts` (Bellevue Jan 10 2026 shown as completed; CA TBA),
  plus everything in `docs/superpowers/plans/missing-assets.md` (join link,
  contact email, real Astro Book Club reading list).
