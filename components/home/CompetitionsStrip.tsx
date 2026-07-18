import Link from 'next/link';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { otherCompetitions, worldScienceStars } from '@/data/competitions';
import styles from './CompetitionsStrip.module.css';

export default function CompetitionsStrip() {
  const items = [...otherCompetitions, worldScienceStars];
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Beyond Astro Bowl"
          title="Train. Compete. Rank."
          intro="Preparation programs led by professional educators and experienced high school volunteers."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {items.map((c) => (
            <Link key={c.name} href="/competitions" className={`haircell ${styles.cell}`}>
              <h3>{c.name}</h3>
              <p className="muted">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
