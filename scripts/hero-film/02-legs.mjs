// Sequential leg chain (scroll-world architecture A).
// Usage: node scripts/hero-film/02-legs.mjs --tier draft|final [--leg N]
// Leg 0 starts from the atom STILL; leg i>0 starts from leg i-1's ACTUAL last
// frame — the frame-identical seam rule. Legs are strictly sequential.
// --leg N re-rolls a single leg (requires leg N-1's mp4 to exist); NOTE:
// re-rolling leg N does NOT invalidate leg N+1 automatically — if leg N's
// last frame changed, re-roll every later leg too.
import { generateVideo, lastFrame } from './lib.mjs';
import { SCENES } from './prompts.mjs';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const tier = args[args.indexOf('--tier') + 1];
const onlyLeg = args.includes('--leg') ? Number(args[args.indexOf('--leg') + 1]) : null;
if (!['draft', 'final'].includes(tier)) throw new Error('need --tier draft|final');

const CFG = {
  draft: { model: 'bytedance/seedance-2.0-fast', resolution: '480p' },
  final: { model: 'bytedance/seedance-2.0', resolution: '720p' },
}[tier];

const work = new URL(`./work/${tier}/`, import.meta.url).pathname;
const stills = new URL('./work/stills/', import.meta.url).pathname;

for (let i = 0; i < SCENES.length; i++) {
  if (onlyLeg != null && i !== onlyLeg) continue;
  const out = `${work}leg${i}.mp4`;
  if (onlyLeg == null && existsSync(out)) { console.log(`skip leg${i} (exists)`); continue; }
  const first = i === 0
    ? `${stills}atom.png`
    : `${work}leg${i - 1}_last.png`;
  if (i > 0 && !existsSync(first)) {
    if (!existsSync(`${work}leg${i - 1}.mp4`)) throw new Error(`leg${i - 1}.mp4 missing — chain is sequential`);
    lastFrame(`${work}leg${i - 1}.mp4`, first);
  }
  console.log(`leg${i} (${SCENES[i].id}) ← ${first}`);
  await generateVideo({ ...CFG, prompt: SCENES[i].leg, firstFramePath: first, outPath: out });
  lastFrame(out, `${work}leg${i}_last.png`);
}
console.log('chain complete');
