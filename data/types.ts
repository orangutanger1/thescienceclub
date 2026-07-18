export type Group = {
  slug: string;
  name: string;
  tagline: string;       // one line, shown on cards
  description: string;   // 1–2 sentences, shown on /groups
  logo: string;          // /images/groups/<slug>.png
  url?: string;          // external site if the group has one
};

export type Officer = {
  name: string;
  roles: string[];       // e.g. ['CEO'] or ['President, Bio Agents']
  photo: string;
};

export type CompetitionEvent = {
  name: string;
  date: string;          // human-readable, e.g. 'January 10, 2026'
  city: string;
  status: 'upcoming' | 'completed' | 'tba';
  url?: string;
};

export type Video = { id: string; title: string };   // id = YouTube video id
export type Book = { title: string; author: string; cover: string };
