import Link from 'next/link';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { videos } from '@/data/media';
import styles from './MediaPreview.module.css';

export default function MediaPreview() {
  const latest = videos[0];
  const cells = [
    {
      title: 'YouTube Channel',
      blurb: 'Student-made explainers on astrophysics, gene editing, AI, and more.',
      img: latest ? `https://i.ytimg.com/vi/${latest.id}/hqdefault.jpg` : undefined,
    },
    { title: 'Astro Book Club', blurb: 'Reading and discussing the best of popular science and science fiction.' },
    { title: 'Science Fiction', blurb: 'Original stories written by members, submitted to the Scholastic Art & Writing Awards.' },
  ];
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Media"
          title="Science, published."
          intro="What the club makes when it isn't competing."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {cells.map((c) => (
            <Link key={c.title} href="/media" className={`haircell ${styles.cell}`}>
              {c.img && <img className={styles.thumb} src={c.img} alt="" />}
              <h3>{c.title}</h3>
              <p className="muted">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
