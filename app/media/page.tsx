import type { Metadata } from 'next';
import Button from '@/components/Button';
import PageHeader from '@/components/PageHeader';
import SectionHeader from '@/components/SectionHeader';
import { books, sciFi, videos } from '@/data/media';
import { site } from '@/data/site';
import styles from './media.module.css';

export const metadata: Metadata = {
  title: 'Media — The Science Club',
  description: 'The Science Club YouTube channel, Astro Book Club reading list, and original science fiction by members.',
};

export default function MediaPage() {
  return (
    <main>
      <PageHeader
        kicker="Media"
        title="Science, published."
        intro="Videos, books, and stories — what the club makes when it isn't competing."
      />

      <section className="container section">
        <SectionHeader
          kicker="YouTube"
          title="The Science Club Channel"
          intro="Student-made explainers on astrophysics, gene editing, AI, and more."
        />
        <div className={`hairgrid ${styles.videoGrid}`}>
          {videos.map((v) => (
            <a
              key={v.id}
              className="haircell"
              href={`https://www.youtube.com/watch?v=${v.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" />
              <h3>{v.title}</h3>
            </a>
          ))}
        </div>
        <div className={styles.cta}>
          <Button href={site.youtubeUrl} variant="outline" arrow>Visit the channel</Button>
        </div>
      </section>

      <section className="container section">
        <SectionHeader
          kicker="Astro Book Club"
          title="What we're reading"
          intro="Popular science and science fiction, discussed together."
        />
        <div className={styles.bookGrid}>
          {books.map((b) => (
            <figure key={b.title} style={{ margin: 0 }}>
              <img src={b.cover} alt={`${b.title} cover`} />
              <figcaption>
                <strong>{b.title}</strong>
                <span className="muted"> — {b.author}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeader kicker="Science Fiction" title="Original stories" intro={sciFi.blurb} />
      </section>
    </main>
  );
}
