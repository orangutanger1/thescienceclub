// One-off: resize the AI-generated hero journey stills from Downloads into
// public/images/hero-journey/ as 1600px webp. Re-run when new assets land
// (e.g. earth.jpeg). Usage: node scripts/prepare-hero-images.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const SRC = '/mnt/c/Users/techu/Downloads';
const OUT = new URL('../public/images/hero-journey/', import.meta.url).pathname;

const ASSETS = {
  'atom.jpeg': 'atom.webp',
  'double_helix.jpeg': 'dna.webp',
  'animla_cell.jpeg': 'cell.webp',
  'human_eye.jpeg': 'eye.webp',
  'iris.jpeg': 'iris.webp',
  'deep_space.jpeg': 'deep-space.webp',
  'earth.jpeg': 'earth.webp', // pending — user still generating
  'solarsystem.jpeg': 'solar-system.webp',
  'spiral_galaxy.jpeg': 'galaxy.webp',
};

await mkdir(OUT, { recursive: true });
for (const [src, out] of Object.entries(ASSETS)) {
  const from = `${SRC}/${src}`;
  if (!existsSync(from)) {
    console.warn(`skip (missing): ${src}`);
    continue;
  }
  const { size } = await sharp(from)
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(`${OUT}${out}`);
  console.log(`${out}  ${(size / 1024).toFixed(0)} KB`);
}
