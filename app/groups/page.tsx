import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { groups } from '@/data/groups';
import styles from './groups.module.css';

export const metadata: Metadata = {
  title: 'Research Groups — The Science Club',
  description: 'Twelve student-led research groups affiliated with The Science Club, from astrophysics to genome editing.',
};

export default function GroupsPage() {
  return (
    <main>
      <PageHeader
        kicker="Research Groups"
        title="Twelve teams. One mission."
        intro="Affiliated research groups are student-led teams that meet on their own cadence to go deep on one field. Any member can join a group — or pitch a new one."
      />
      <div className="container section" style={{ marginTop: 0 }}>
        <div className={`hairgrid ${styles.grid}`}>
          {groups.map((g) => (
            <div key={g.slug} className={`haircell ${styles.cell}`}>
              <img className={styles.logo} src={g.logo} alt={`${g.name} logo`} />
              <h3>{g.name}</h3>
              <p className="muted">{g.description}</p>
              {g.url && (
                <a className={styles.ext} href={g.url} target="_blank" rel="noopener noreferrer">
                  Visit site →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
