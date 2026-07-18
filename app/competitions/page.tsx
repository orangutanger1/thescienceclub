import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import SectionHeader from '@/components/SectionHeader';
import { astroBowl, otherCompetitions, worldScienceStars } from '@/data/competitions';
import styles from './competitions.module.css';

export const metadata: Metadata = {
  title: 'Competitions — The Science Club',
  description: 'The National Astro Bowl, Science Bowl and Biology Bowl prep, science fair coaching, and the World Science Stars ranking.',
};

export default function CompetitionsPage() {
  return (
    <main>
      <PageHeader
        kicker="Competitions"
        title="National Astro Bowl"
        intro={astroBowl.pitch}
      />
      <div className="container" style={{ marginTop: 24 }}>
        <ul className={styles.subjects}>
          {astroBowl.subjects.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <table className={styles.eventTable}>
          <thead>
            <tr><th>Regional</th><th>Location</th><th>Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            {astroBowl.events.map((e) => (
              <tr key={e.name}>
                <td>{e.name}</td>
                <td>{e.city}</td>
                <td>{e.date}</td>
                <td>
                  <span className={`${styles.status} ${e.status === 'completed' ? styles.completed : styles.upcoming}`}>
                    {e.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="container section">
        <SectionHeader
          kicker="Preparation programs"
          title="Train with us."
          intro="Professional educators and experienced high school volunteers prepare members for national competitions."
        />
        <div className={`hairgrid ${styles.prepGrid}`}>
          {otherCompetitions.map((c) => (
            <div key={c.name} className="haircell">
              <h3>{c.name}</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>{c.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeader
          kicker="Rankings"
          title={worldScienceStars.name}
          intro={worldScienceStars.blurb}
        />
      </section>
    </main>
  );
}
