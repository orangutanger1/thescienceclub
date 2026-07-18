import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { officers } from '@/data/officers';
import styles from './officers.module.css';

export const metadata: Metadata = {
  title: 'Officers — The Science Club',
  description: 'The student officers who run The Science Club and its research groups.',
};

export default function OfficersPage() {
  return (
    <main>
      <PageHeader
        kicker="Officers"
        title="Run by students."
        intro="The leadership team behind the club and its research groups."
      />
      <div className="container section" style={{ marginTop: 0 }}>
        <div className={`hairgrid ${styles.grid}`}>
          {officers.map((o) => (
            <div key={o.name} className={`haircell ${styles.cell}`}>
              <img src={o.photo} alt={`Portrait of ${o.name}`} />
              <div className={styles.meta}>
                <h3>{o.name}</h3>
                <p className="muted">{o.roles.join(' · ')}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
