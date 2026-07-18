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
  const imgs = html.match(/https:\/\/lh\d+(?:-[a-z]+)?\.googleusercontent\.com\/[A-Za-z0-9_\-./=]+/g) ?? [];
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
