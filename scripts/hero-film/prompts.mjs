// Single source of truth for all generation prompts.
// STILL_STYLE is repeated VERBATIM in every still prompt — cohesion depends on it.
export const STILL_STYLE =
  'Cinematic scientific visualization, photoreal macro render, deep blacks and ' +
  'luminous highlights, strong silhouette and depth of field, high contrast ' +
  'monochrome-friendly lighting, centered subject on near-black void. ' +
  'No text, no letters, no logos, no watermark.';

// Scroll-world motion-handoff contract: every leg OPENS and CLOSES in the
// same plain, slow, steady outward drift — the varied camera moves (orbits,
// corkscrews, rolls) live mid-leg only, where they're safe because a leg is
// one continuous render. Only the seam itself may never carry rotation or a
// reversal.
const OPEN = 'Single continuous cinematic camera move, no cuts. Continue the same slow, steady outward drift. ';
const SETTLE =
  ' In the final second, all rotation eases off and the camera settles back ' +
  'into a slow, steady, continuous outward drift, never reversing, never ' +
  'pushing in. No text, no letters, no logos.';

export const SCENES = [
  {
    id: 'atom',
    still: `${STILL_STYLE} Subject: a single atom — a glowing nucleus wrapped in soft electron probability shells, floating in a black void.`,
    leg: `${OPEN}The camera pulls backward from a glowing atom while sweeping in a slow half-orbit around it, keeping the nucleus centered as the perspective swings and the electron shells shrink into the growing darkness.${SETTLE}`,
  },
  {
    id: 'dna',
    still: `${STILL_STYLE} Subject: a DNA double helix strand, macro close-up, elegant twisting geometry, shallow depth of field.`,
    leg: `${OPEN}The receding atom is revealed to be one of countless atoms forming a luminous DNA double helix; the camera corkscrews around the helix axis as it pulls outward, the strand twisting past from a constantly changing angle.${SETTLE}`,
  },
  {
    id: 'cell',
    still: `${STILL_STYLE} Subject: the interior of a living cell — translucent membrane, organelles, nucleus, volumetric light.`,
    leg: `${OPEN}The DNA helix shrinks, dissolves into the glow of the cell nucleus and disappears completely inside it; by mid-shot only the nucleus, translucent membrane and organelles remain while the camera cranes slowly upward, tilting down as the full cell reveals below.${SETTLE}`,
  },
  {
    id: 'earth',
    still: `${STILL_STYLE} Subject: planet Earth seen from low orbit, day-night terminator line, thin glowing atmosphere, black space behind.`,
    leg: `${OPEN}The living world recedes until it is revealed as planet Earth seen from orbit — terminator line and thin atmosphere glow — while the camera swings in a slow half-orbit around the planet, city lights wheeling past beneath, before drifting on into black space.${SETTLE}`,
  },
  {
    id: 'solar',
    still: `${STILL_STYLE} Subject: the solar system from an oblique angle — brilliant sun, faint planetary orbit lines, planets as bright points.`,
    leg: `${OPEN}Earth shrinks to a pale dot among the planets as the whole solar system comes into view — the sun brilliant at center, faint orbital paths — while the camera climbs in a gentle rising arc high above the orbital plane, the rings of orbits tilting into a top-down view.${SETTLE}`,
  },
  {
    id: 'galaxy',
    still: `${STILL_STYLE} Subject: a grand spiral galaxy, dense starfield, luminous core, sweeping arms.`,
    leg: `${OPEN}The solar system fades to a single star among billions as a grand spiral galaxy is revealed — sweeping luminous arms, dense starfield — the frame slowly rolling as the camera glides outward, stars streaming past in gentle parallax.${SETTLE}`,
  },
];
