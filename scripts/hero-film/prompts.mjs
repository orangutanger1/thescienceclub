// Single source of truth for all generation prompts.
// STILL_STYLE is repeated VERBATIM in every still prompt — cohesion depends on it.
export const STILL_STYLE =
  'Cinematic scientific visualization, photoreal macro render, deep blacks and ' +
  'luminous highlights, strong silhouette and depth of field, high contrast ' +
  'monochrome-friendly lighting, centered subject on near-black void. ' +
  'No text, no letters, no logos, no watermark.';

// The seam contract, verbatim at the end of every leg prompt (scroll-world
// motion-handoff): legs end settling into the same steady outward drift the
// next leg continues.
const SETTLE =
  ' The camera never reverses, never pushes in, never cuts. It ends settling ' +
  'into a slow, steady, continuous outward drift. No text, no letters, no logos.';

export const SCENES = [
  {
    id: 'atom',
    still: `${STILL_STYLE} Subject: a single atom — a glowing nucleus wrapped in soft electron probability shells, floating in a black void.`,
    leg: `Single continuous cinematic camera move, no cuts. The camera pulls slowly backward and outward from a glowing atom; its electron shells shrink toward the center of frame as darkness grows around it.${SETTLE}`,
  },
  {
    id: 'dna',
    still: `${STILL_STYLE} Subject: a DNA double helix strand, macro close-up, elegant twisting geometry, shallow depth of field.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The receding atom is revealed to be one of countless atoms forming a luminous DNA double helix; the helix now fills the frame as the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'cell',
    still: `${STILL_STYLE} Subject: the interior of a living cell — translucent membrane, organelles, nucleus, volumetric light.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The DNA helix recedes and is revealed to sit inside the nucleus of a living cell; translucent membrane and organelles pass by as the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'earth',
    still: `${STILL_STYLE} Subject: planet Earth seen from low orbit, day-night terminator line, thin glowing atmosphere, black space behind.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The living world recedes until it is revealed as planet Earth seen from orbit — terminator line and thin atmosphere glow — as the camera keeps drifting outward into space.${SETTLE}`,
  },
  {
    id: 'solar',
    still: `${STILL_STYLE} Subject: the solar system from an oblique angle — brilliant sun, faint planetary orbit lines, planets as bright points.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. Earth shrinks to a pale dot among the planets as the whole solar system comes into view — the sun brilliant at center, faint orbital paths — while the camera keeps drifting outward.${SETTLE}`,
  },
  {
    id: 'galaxy',
    still: `${STILL_STYLE} Subject: a grand spiral galaxy, dense starfield, luminous core, sweeping arms.`,
    leg: `Continue the exact same smooth continuous pull-back with no cuts. The solar system fades to a single star among billions as a grand spiral galaxy is revealed — sweeping luminous arms, dense starfield — and the camera settles, drifting gently outward among the stars.${SETTLE}`,
  },
];
