import type { Video, Book } from './types';

// Video ids/titles pulled from the club's live YouTube RSS feed
// (https://www.youtube.com/feeds/videos.xml?channel_id=UCB45Fba3KLtYfN4pkou-68g)
// on 2026-07-17 - 3 most recent uploads, real ids, verified against the
// raw feed XML.
export const videos: Video[] = [
  { id: '1Yqa-raUfIc', title: 'General Relativity' },
  { id: 'dh0dWcqck-Y', title: 'Gene Editing' },
  { id: 'QiWPwk4I-Vg', title: 'Space Race' },
];

// NOTE FOR COMMISSIONER REVIEW: the source site's /astro-book-club page has
// no actual book titles or authors anywhere in its HTML (verified directly -
// the page only says "Click on the book cover to see club members' reviews"
// with no picks listed). The 2 harvested "book cover" images
// (public/images/media/book-01.jpg, book-02.jpg) are generic AI-illustrated
// club artwork - not photos of real, identifiable published books. Each
// cover's only visible text is "The Science Club," so the entries below are
// captioned as what the images actually are (club-made cover art) rather
// than inventing a real title/author. Only 2 covers exist (Task 3 harvest),
// so only 2 entries are included - no third book was invented. Pending: the
// commissioner's real reading list (see docs/superpowers/plans/missing-assets.md §5).
export const books: Book[] = [
  { title: 'The Science Club (cover art I)', author: 'Original club artwork', cover: '/images/media/book-01.jpg' },
  { title: 'The Science Club (cover art II)', author: 'Original club artwork', cover: '/images/media/book-02.jpg' },
];

export const sciFi = {
  blurb:
    'Club members write original science fiction, share it at meetings, and submit standout stories to the Scholastic Art & Writing Awards.',
};
