// Scene sequence for the hero scale journey. Layer i is exactly framed at
// zoom coordinate z = i (see heroTimeline.ts). Scenes without a statement are
// pure visual transitions (no caption).
export interface HeroScene {
  id: string;
  src: string;
  marker?: string;
  statement?: string;
  groups?: string;
}

export const HERO_SCENES: readonly HeroScene[] = [
  {
    id: 'atom',
    src: '/images/hero-journey/atom.webp',
  },
  {
    id: 'dna',
    src: '/images/hero-journey/dna.webp',
    marker: '10⁻⁸ m',
    statement: 'Rewriting the code of life.',
    groups: 'Genome Editing & Genetic Engineering',
  },
  {
    id: 'cell',
    src: '/images/hero-journey/cell.webp',
    marker: '10⁻⁵ m',
    statement: 'Biology, longevity, AI-accelerated research.',
    groups: 'Bio Agents · Anti-Aging Research Group',
  },
  {
    id: 'eye',
    src: '/images/hero-journey/eye.webp',
    marker: '10⁰ m',
    statement: 'How minds work — engineering for medicine.',
    groups: 'Psychology · Biomedical Engineering · AI Life Guardian',
  },
  {
    id: 'iris',
    src: '/images/hero-journey/iris.webp',
  },
  {
    id: 'deep-space',
    src: '/images/hero-journey/deep-space.webp',
  },
  {
    id: 'earth',
    src: '/images/hero-journey/earth.webp',
    marker: '10⁷ m',
    statement: 'A changing planet, core to atmosphere.',
    groups: 'Earth Science Club · Climate Change Task Force',
  },
  {
    id: 'solar-system',
    src: '/images/hero-journey/solar-system.webp',
    marker: '10¹² m',
    statement: 'Reaching for orbit.',
    groups: 'Young Aerospace Engineers Society',
  },
  {
    id: 'galaxy',
    src: '/images/hero-journey/galaxy.webp',
    marker: '10²¹ m',
    statement: 'Stars, galaxies, and the physics between them.',
    groups: 'Astrophysics Club',
  },
] as const;

export const STATIC_FALLBACK_SRC = '/images/hero-journey/galaxy.webp';
