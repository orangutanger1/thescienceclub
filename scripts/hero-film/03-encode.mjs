// Encode final legs for scrubbing + extract posters.
// Usage: node scripts/hero-film/03-encode.mjs [--tier final]
// crf 20, GOP 8 (short GOP = cheap seeks; blob loading makes it seekable
// anywhere), faststart, no audio, light unsharp against video softness.
import { run, firstFrame, ensureDir } from './lib.mjs';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const tier = args.includes('--tier') ? args[args.indexOf('--tier') + 1] : 'final';
const work = new URL(`./work/${tier}/`, import.meta.url).pathname;
const pub = new URL('../../public/hero-film/', import.meta.url).pathname;

for (let i = 0; i < 6; i++) {
  const src = `${work}leg${i}.mp4`;
  if (!existsSync(src)) throw new Error(`${src} missing`);
  const out = `${pub}leg${i}.mp4`;
  ensureDir(out);
  run(['-y', '-i', src, '-an', '-vf', 'unsharp=5:5:0.8:5:5:0.0',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-g', '8', '-keyint_min', '8', '-sc_threshold', '0',
    '-movflags', '+faststart', out]);
  const posterPng = `${work}poster${i}.png`;
  firstFrame(out, posterPng);
  run(['-y', '-i', posterPng, '-vf', 'scale=1280:-2', `${pub}poster${i}.webp`]);
  console.log(`encoded leg${i} + poster${i}`);
}
