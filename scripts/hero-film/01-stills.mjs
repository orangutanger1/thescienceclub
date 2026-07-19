// Usage: node scripts/hero-film/01-stills.mjs [id ...]
// No args = all scenes; pass ids (e.g. "dna") to re-roll individually.
import { generateImage } from './lib.mjs';
import { SCENES } from './prompts.mjs';
import { existsSync } from 'node:fs';

const MODEL = 'bytedance-seed/seedream-4.5';
const only = process.argv.slice(2);
const work = new URL('./work/stills/', import.meta.url).pathname;

for (const s of SCENES) {
  if (only.length && !only.includes(s.id)) continue;
  const out = `${work}${s.id}.png`;
  if (!only.length && existsSync(out)) { console.log(`skip ${s.id} (exists)`); continue; }
  console.log(`generating still: ${s.id}`);
  await generateImage(MODEL, s.still, out);
}
