import type { Video, Book } from './types';

// Video ids/titles pulled from the club's live YouTube RSS feed
// (https://www.youtube.com/feeds/videos.xml?channel_id=UCB45Fba3KLtYfN4pkou-68g)
// on 2026-07-17 — 3 most recent uploads, real ids, verified against the
// raw feed XML.
export const videos: Video[] = [
  { id: '1Yqa-raUfIc', title: 'General Relativity' },
  { id: 'dh0dWcqck-Y', title: 'Gene Editing' },
  { id: 'QiWPwk4I-Vg', title: 'Space Race' },
];

// NOTE FOR COMMISSIONER REVIEW: the source site's /astro-book-club page has
// no actual book titles or authors anywhere in its HTML (verified directly —
// the page only says "Click on the book cover to see club members' reviews"
// with no picks listed). The 2 harvested "book cover" images
// (public/images/media/book-01.jpg, book-02.jpg) are generic AI-illustrated
// artwork reading only "THE SCIENCE CLUB" — they do not depict any real,
// identifiable book with a title/author printed on the jacket. Rather than
// invent a plausible-sounding title/author, both entries below are flagged
// as placeholders pending real reading-list data from the club. Only 2
// covers exist (Task 3 harvest), so only 2 entries are included — no third
// book was invented.
export const books: Book[] = [
  { title: 'Astro Book Club Pick — title TBD', author: 'Author TBD', cover: '/images/media/book-01.jpg' },
  { title: 'Astro Book Club Pick — title TBD', author: 'Author TBD', cover: '/images/media/book-02.jpg' },
];

export const sciFi = {
  blurb:
    'Club members write original science fiction, share it at meetings, and submit standout stories to the Scholastic Art & Writing Awards.',
};
