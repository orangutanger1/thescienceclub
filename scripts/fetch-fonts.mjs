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
