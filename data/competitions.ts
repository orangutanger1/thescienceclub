import type { CompetitionEvent } from './types';

export const astroBowl = {
  name: 'National Astro Bowl',
  pitch:
    'A quiz-bowl competition run by The Science Club covering Astronomy, Biology, Chemistry, Earth Science, and Physics. Teams of students face off in fast-paced rounds at regional events across the country.',
  subjects: ['Astronomy', 'Biology', 'Chemistry', 'Earth Science', 'Physics'],
  events: [
    { name: 'Northwest Regional', date: 'January 10, 2026', city: 'Bellevue, WA', status: 'completed' },
    { name: 'California Regionals', date: 'Dates TBA', city: 'California', status: 'tba' },
  ] satisfies CompetitionEvent[],
};

export const otherCompetitions = [
  { name: 'Science Bowl Prep', blurb: 'Training for the DOE National Science Bowl, led by professional educators and experienced high school volunteers.' },
  { name: 'Biology Bowl Prep', blurb: 'Focused preparation for biology quiz-bowl competitions.' },
  { name: 'Science Fair Coaching', blurb: 'Mentorship for students building original science fair projects.' },
];

export const worldScienceStars = {
  name: 'World Science Stars',
  blurb:
    'An annual ranking of high school and middle school science students based on performance in prestigious competitions.',
};
