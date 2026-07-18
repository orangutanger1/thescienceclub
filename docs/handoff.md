# Handoff notes

- Live preview: _pending — add the vercel.app URL after the first deploy_
- To update content: edit files in `data/` (groups, officers, competitions,
  media, site links), commit, push — Vercel redeploys automatically.
- Domain: in the Vercel project settings → Domains, add thescienceclub.org;
  give the club the DNS records Vercel shows (A / CNAME).
- Copy needing commissioner review: group descriptions in `data/groups.ts`,
  "What it costs" cell in `app/about/page.tsx`, competition dates in
  `data/competitions.ts` (Bellevue Jan 10 2026 shown as completed; CA TBA),
  plus everything in `docs/superpowers/plans/missing-assets.md` (join link,
  contact email, real Astro Book Club reading list).
